import { Injectable } from '@nestjs/common';
import { LoanStatus, Prisma } from '@prisma/client';
import { ConflictError, NotFoundError } from '../common/exceptions';
import { pageArgs, pageOf, sortBy } from '../common/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { SettingService } from '../settings/settings.service';
import { CreateLoanDto } from './dto/create-loan.dto';
import { ListLoansDto } from './dto/list-loans.dto';
const DAY = 86_400_000;
const SORTS = ['borrowedAt', 'dueAt'];
export const TRANSITIONS: Record<LoanStatus, LoanStatus[]> = {
  borrowed: ['returned', 'lost'],
  returned: [],
  lost: [],
};
export function calcFine(
  dueAt: Date,
  returnedAt: Date,
  perDay: Prisma.Decimal,
): Prisma.Decimal {
  const late = Math.max(
    0,
    Math.ceil((returnedAt.getTime() - dueAt.getTime()) / DAY),
  );
  return perDay.mul(late).toDecimalPlaces(2);
}
@Injectable()
export class LoansService {
  constructor(
    private prisma: PrismaService,
    private settings: SettingService,
  ) {}
  async list(q: ListLoansDto, scopeMemberId?: number) {
    const where: Prisma.LoanWhereInput = {
      deletedAt: null,
      status: q.status,
      memberId: scopeMemberId ?? q.memberId,
    };
    const [items, total] = await Promise.all([
      this.prisma.loan.findMany({
        where,
        orderBy: sortBy<Prisma.LoanOrderByWithRelationInput>(
          q,
          SORTS,
          'borrowedAt',
        ),
        ...pageArgs(q),
        include: {
          book: { select: { id: true, title: true } },
          member: { select: { id: true, name: true } },
        },
      }),
      this.prisma.loan.count({ where }),
    ]);
    return pageOf(items, total, q);
  }
  async get(id: number, scopeMemberId?: number) {
    const loan = await this.prisma.loan.findFirst({
      where: { id, deletedAt: null, memberId: scopeMemberId },
      include: { events: { orderBy: { id: 'asc' } } },
    });
    if (!loan) throw new NotFoundError('Loan not found');
    return loan;
  }
  async lend(dto: CreateLoanDto, actorUserId?: number) {
    const loanDays = await this.settings.getNumber('loan_days');
    const maxLoans = await this.settings.getNumber('max_loans_per_member');
    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM books where id = ${dto.bookId} FOR UPDATE`;
      await tx.$queryRaw`SELECT id FROM members where id = ${dto.memberId} FOR UPDATE`;
      const book = await tx.book.findFirst({
        where: { id: dto.bookId, deletedAt: null },
      });
      const member = await tx.member.findFirst({
        where: { id: dto.memberId, deletedAt: null },
      });
      if (!book) throw new NotFoundError('Book not found');
      if (!member) throw new NotFoundError('Member not found');
      const out = await tx.loan.count({
        where: {
          bookId: book.id,
          status: { in: ['borrowed', 'lost'] },
          deletedAt: null,
        },
      });
      if (out >= book.totalCopies)
        throw new ConflictError('No free copy of this book available');
      const has = await tx.loan.count({
        where: { memberId: member.id, status: 'borrowed', deletedAt: null },
      });
      if (has >= maxLoans)
        throw new ConflictError('Member has reached the maximum loan limit');
      const loan = await tx.loan.create({
        data: {
          bookId: book.id,
          memberId: member.id,
          dueAt: new Date(Date.now() + loanDays * DAY),
        },
      });
      await tx.loanEvent.create({
        data: { loanId: loan.id, toStatus: 'borrowed', actorUserId },
      });
      return loan;
    });
  }
  returnLoan(id: number, actorUserId?: number) {
    return this.move(id, 'returned', actorUserId);
  }
  markLost(id: number, actorUserId?: number) {
    return this.move(id, 'lost', actorUserId);
  }
  private async move(id: number, to: LoanStatus, actorUserId?: number) {
    const perDay = await this.settings.getDecimal('fine_per_day');
    const currency = await this.settings.get('fine_currency');
    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM loans where id =${id} FOR UPDATE`;
      const loan = await tx.loan.findFirst({ where: { id, deletedAt: null } });
      if (!loan) throw new NotFoundError('Loan not found');
      if (!TRANSITIONS[loan.status].includes(to))
        throw new ConflictError(`A ${loan.status} loan cannot become ${to}`);
      const now = new Date();
      const updated = await tx.loan.update({
        where: { id },
        data: {
          status: to,
          ...(to === 'returned'
            ? {
                returnedAt: now,
                fineAmount: calcFine(loan.dueAt, now, perDay),
                fineCurrency: currency,
              }
            : {}),
        },
      });
      await tx.loanEvent.create({
        data: {
          loanId: id,
          fromStatus: loan.status,
          toStatus: to,
          actorUserId,
        },
      });
      return updated;
    });
  }
}
