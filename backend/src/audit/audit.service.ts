import { Injectable } from '@nestjs/common';
import { LoanStatus, Prisma } from '@prisma/client';
import { pageArgs, pageOf, sortBy } from '../common/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { AuditAction, ListAuditDto } from './dto/list-audit.dto';

const SORTS = ['createdAt', 'id'] as const;

const TO_STATUS: Record<AuditAction, LoanStatus> = {
  lent: 'borrowed',
  returned: 'returned',
  lost: 'lost',
};
const ACTION: Record<LoanStatus, AuditAction> = {
  borrowed: 'lent',
  returned: 'returned',
  lost: 'lost',
};

// Read-only view over loan_events. Never select password_hash.
const select = {
  id: true,
  loanId: true,
  fromStatus: true,
  toStatus: true,
  createdAt: true,
  actor: {
    select: { id: true, email: true, role: { select: { name: true } } },
  },
  loan: {
    select: {
      book: { select: { id: true, title: true } },
      member: { select: { id: true, name: true } },
    },
  },
} as const;

type Row = Prisma.LoanEventGetPayload<{ select: typeof select }>;

const view = (e: Row) => ({
  id: e.id,
  loanId: e.loanId,
  action: ACTION[e.toStatus],
  fromStatus: e.fromStatus,
  toStatus: e.toStatus,
  createdAt: e.createdAt,
  // null when the event has no recorded actor
  actor: e.actor
    ? { id: e.actor.id, email: e.actor.email, role: e.actor.role.name }
    : null,
  book: e.loan.book,
  member: e.loan.member,
});

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async list(q: ListAuditDto) {
    const where: Prisma.LoanEventWhereInput = {
      toStatus: q.action ? TO_STATUS[q.action] : undefined,
      loanId: q.loanId,
      actorUserId: q.actorUserId,
      loan: q.memberId === undefined ? undefined : { memberId: q.memberId },
      createdAt:
        q.from || q.to
          ? {
              gte: q.from ? new Date(q.from) : undefined,
              lte: q.to ? new Date(q.to) : undefined,
            }
          : undefined,
    };
    const primary = sortBy<Prisma.LoanEventOrderByWithRelationInput>(
      q,
      SORTS,
      'createdAt',
    );
    // id breaks ties so pages never repeat or skip rows
    const orderBy: Prisma.LoanEventOrderByWithRelationInput[] =
      'id' in primary ? [primary] : [primary, { id: q.order }];
    const [items, total] = await Promise.all([
      this.prisma.loanEvent.findMany({
        where,
        select,
        orderBy,
        ...pageArgs(q),
      }),
      this.prisma.loanEvent.count({ where }),
    ]);
    return pageOf(items.map(view), total, q);
  }
}
