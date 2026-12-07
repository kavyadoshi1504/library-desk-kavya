import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// Read-only: counts and one sum, all computed in the database.
@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async summary() {
    const now = new Date();
    const live = { deletedAt: null };
    const [books, members, loansOut, overdue, fines] = await Promise.all([
      this.prisma.book.count({ where: live }),
      this.prisma.member.count({ where: live }),
      this.prisma.loan.count({ where: { ...live, status: 'borrowed' } }),
      this.prisma.loan.count({
        where: { ...live, status: 'borrowed', dueAt: { lt: now } },
      }),
      this.prisma.loan.groupBy({
        by: ['fineCurrency'],
        where: { ...live, fineAmount: { not: null } },
        _sum: { fineAmount: true },
      }),
    ]);
    const finesCharged = fines
      .flatMap((f) =>
        f.fineCurrency && f._sum.fineAmount
          ? [{ currency: f.fineCurrency, amount: f._sum.fineAmount.toFixed(2) }]
          : [],
      )
      .sort((a, b) => a.currency.localeCompare(b.currency));
    return { books, members, loansOut, overdue, finesCharged };
  }
}
