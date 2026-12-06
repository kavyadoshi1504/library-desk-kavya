import { Prisma } from '@prisma/client';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../common/exceptions';
import { PrismaService } from '../prisma/prisma.service';
import { SettingService } from '../settings/settings.service';
import { ListLoansDto } from './dto/list-loans.dto';
import { calcFine, LoansService, TRANSITIONS } from './loans.service';
const DAY = 86_400_000;
const D = (s: string) => new Prisma.Decimal(s);
describe('calcFine', () => {
  const due = new Date('2026-01-01T00:00:00Z');
  it('2.5 days late counts as 3 days', () => {
    expect(
      calcFine(due, new Date(due.getTime() + 2.5 * DAY), D('0.50')).toFixed(2),
    ).toBe('1.50');
  });
  it('on time is zero', () => {
    expect(
      calcFine(due, new Date(due.getTime() - DAY), D('0.50')).toFixed(2),
    ).toBe('0.00');
  });
  it('is exact where floats are not', () => {
    expect(0.1 * 3).not.toBe(0.3);
    expect(
      calcFine(due, new Date(due.getTime() + 3 * DAY), D('0.1')).toFixed(2),
    ).toBe('0.30');
  });
  it('rounds once, at the end', () => {
    expect(
      calcFine(due, new Date(due.getTime() + DAY), D('0.333')).toFixed(2),
    ).toBe('0.33');
  });
});
describe('TRANSITIONS', () => {
  it('only borrowed can move, to returned or lost', () => {
    expect(TRANSITIONS.borrowed).toEqual(['returned', 'lost']);
    expect(TRANSITIONS.returned).toEqual([]);
    expect(TRANSITIONS.lost).toEqual([]);
  });
});
describe('LoansService', () => {
  const tx = {
    $queryRaw: jest.fn(),
    book: { findFirst: jest.fn() },
    member: { findFirst: jest.fn() },
    loan: {
      count: jest.fn(),
      create: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    loanEvent: { create: jest.fn() },
  };
  const prisma = {
    loan: { findMany: jest.fn(), findFirst: jest.fn(), count: jest.fn() },
    $transaction: jest.fn(),
  };
  const settings = {
    getNumber: jest.fn(),
    getDecimal: jest.fn(),
    get: jest.fn(),
  };
  const svc = new LoansService(
    prisma as unknown as PrismaService,
    settings as unknown as SettingService,
  );
  beforeEach(() => {
    jest.resetAllMocks();
    prisma.$transaction.mockImplementation((cb) => cb(tx));
    settings.getNumber.mockImplementation(
      async (k: string) =>
        (
          ({ loan_days: 14, max_loans_per_member: 3 }) as Record<string, number>
        )[k],
    );
    settings.getDecimal.mockResolvedValue(D('0.50'));
    settings.get.mockResolvedValue('INR');
  });
  describe('lend', () => {
    const ok = () => {
      tx.book.findFirst.mockResolvedValue({ id: 1, totalCopies: 2 });
      tx.member.findFirst.mockResolvedValue({ id: 2 });
    };
    it('creates the loan and its first event', async () => {
      ok();
      tx.loan.count.mockResolvedValue(0);
      tx.loan.create.mockResolvedValue({ id: 9 });
      await svc.lend({ bookId: 1, memberId: 2 }, 5);
      expect(tx.loanEvent.create).toHaveBeenCalledWith({
        data: { loanId: 9, toStatus: 'borrowed', actorUserId: 5 },
      });
    });
    it('throws NotFoundError for a missing book or member', async () => {
      tx.book.findFirst.mockResolvedValue(null);
      tx.member.findFirst.mockResolvedValue({ id: 2 });
      await expect(svc.lend({ bookId: 1, memberId: 2 })).rejects.toThrow(
        NotFoundError,
      );
      tx.book.findFirst.mockResolvedValue({ id: 1, totalCopies: 1 });
      tx.member.findFirst.mockResolvedValue(null);
      await expect(svc.lend({ bookId: 1, memberId: 2 })).rejects.toThrow(
        NotFoundError,
      );
    });
    it('refuses when no copy is free', async () => {
      ok();
      tx.loan.count.mockResolvedValueOnce(2);
      await expect(svc.lend({ bookId: 1, memberId: 2 })).rejects.toThrow(
        'No free copy',
      );
    });
    it('counts lost copies as unavailable', async () => {
      ok();
      tx.loan.count.mockResolvedValueOnce(0);
      tx.loan.create.mockResolvedValue({ id: 9 });
      await svc.lend({ bookId: 1, memberId: 2 });
      expect(tx.loan.count).toHaveBeenNthCalledWith(1, {
        where: {
          bookId: 1,
          status: { in: ['borrowed', 'lost'] },
          deletedAt: null,
        },
      });
    });
    it('refuses a member at the limit', async () => {
      ok();
      tx.loan.count.mockResolvedValueOnce(0).mockResolvedValueOnce(3);
      await expect(svc.lend({ bookId: 1, memberId: 2 })).rejects.toThrow(
        'loan limit',
      );
      expect(tx.loan.create).not.toHaveBeenCalled();
    });
    it('passes a failing second write up, so the transaction rolls back', async () => {
      ok();
      tx.loan.count.mockResolvedValue(0);
      tx.loan.create.mockResolvedValue({ id: 9 });
      tx.loanEvent.create.mockRejectedValue(new Error('boom'));
      await expect(svc.lend({ bookId: 1, memberId: 2 })).rejects.toThrow(
        'boom',
      );
    });
  });

  describe('return and lose', () => {
    const borrowed = (daysAgo: number) => ({
      id: 1,
      status: 'borrowed',
      dueAt: new Date(Date.now() - daysAgo * DAY),
    });
    it('returns a late loan with an exact fine and currency', async () => {
      tx.loan.findFirst.mockResolvedValue(borrowed(2.5));
      tx.loan.update.mockResolvedValue({});
      await svc.returnLoan(1, 5);
      const data = tx.loan.update.mock.calls[0][0].data;
      expect(data.status).toBe('returned');
      expect(data.fineAmount.toFixed(2)).toBe('1.50');
      expect(data.fineCurrency).toBe('INR');
      expect(tx.loanEvent.create).toHaveBeenCalledWith({
        data: {
          loanId: 1,
          fromStatus: 'borrowed',
          toStatus: 'returned',
          actorUserId: 5,
        },
      });
    });
    it('marks lost without a fine', async () => {
      tx.loan.findFirst.mockResolvedValue(borrowed(1));
      tx.loan.update.mockResolvedValue({});
      await svc.markLost(1);
      expect(tx.loan.update.mock.calls[0][0].data).toEqual({ status: 'lost' });
    });
    it('refuses a bad move (returned -> returned, lost -> returned)', async () => {
      tx.loan.findFirst.mockResolvedValue({
        id: 1,
        status: 'returned',
        dueAt: new Date(),
      });
      await expect(svc.returnLoan(1)).rejects.toThrow(ConflictError);
      tx.loan.findFirst.mockResolvedValue({
        id: 1,
        status: 'lost',
        dueAt: new Date(),
      });
      await expect(svc.returnLoan(1)).rejects.toThrow(ConflictError);
      expect(tx.loan.update).not.toHaveBeenCalled();
    });
    it('throws NotFoundError for a missing loan', async () => {
      tx.loan.findFirst.mockResolvedValue(null);
      await expect(svc.returnLoan(1)).rejects.toThrow(NotFoundError);
    });
  });

  describe('reads', () => {
    it('list: the signed-in scope beats a client-supplied member id', async () => {
      prisma.loan.findMany.mockResolvedValue([]);
      prisma.loan.count.mockResolvedValue(0);
      await svc.list(Object.assign(new ListLoansDto(), { memberId: 99 }), 5);
      expect(prisma.loan.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ memberId: 5, deletedAt: null }),
        }),
      );
    });
    it('list paginates', async () => {
      prisma.loan.findMany.mockResolvedValue([]);
      prisma.loan.count.mockResolvedValue(0);
      await svc.list(
        Object.assign(new ListLoansDto(), { page: 2, pageSize: 10 }),
      );
      expect(prisma.loan.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 10, take: 10 }),
      );
    });
    it('list refuses a sort field that is not whitelisted', async () => {
      await expect(
        svc.list(Object.assign(new ListLoansDto(), { sort: 'fineAmount' })),
      ).rejects.toThrow(ValidationError);
    });
    it('get puts the member in the where clause and 404s out of scope', async () => {
      prisma.loan.findFirst.mockResolvedValue(null);
      await expect(svc.get(7, 5)).rejects.toThrow(NotFoundError);
      expect(prisma.loan.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 7, deletedAt: null, memberId: 5 },
        }),
      );
    });
  });
});
