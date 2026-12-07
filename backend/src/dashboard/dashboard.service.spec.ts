import { PrismaService } from '../prisma/prisma.service';
import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  const book = { count: jest.fn() };
  const member = { count: jest.fn() };
  const loan = { count: jest.fn(), groupBy: jest.fn() };
  const svc = new DashboardService({
    book,
    member,
    loan,
  } as unknown as PrismaService);
  const NOW = new Date('2026-12-07T10:00:00Z');
  const money = (v: string) => ({ toFixed: () => v });

  beforeEach(() => {
    jest.resetAllMocks();
    jest.useFakeTimers().setSystemTime(NOW);
    book.count.mockResolvedValue(0);
    member.count.mockResolvedValue(0);
    loan.count.mockResolvedValue(0);
    loan.groupBy.mockResolvedValue([]);
  });
  afterEach(() => jest.useRealTimers());

  it('counts only live rows, and overdue means borrowed and past due', async () => {
    await svc.summary();
    expect(book.count).toHaveBeenCalledWith({ where: { deletedAt: null } });
    expect(member.count).toHaveBeenCalledWith({ where: { deletedAt: null } });
    expect(loan.count).toHaveBeenNthCalledWith(1, {
      where: { deletedAt: null, status: 'borrowed' },
    });
    expect(loan.count).toHaveBeenNthCalledWith(2, {
      where: { deletedAt: null, status: 'borrowed', dueAt: { lt: NOW } },
    });
    expect(loan.groupBy).toHaveBeenCalledWith(
      expect.objectContaining({
        by: ['fineCurrency'],
        where: { deletedAt: null, fineAmount: { not: null } },
      }),
    );
  });

  it('returns the five numbers', async () => {
    book.count.mockResolvedValue(200);
    member.count.mockResolvedValue(5);
    loan.count.mockResolvedValueOnce(3).mockResolvedValueOnce(1);
    loan.groupBy.mockResolvedValue([
      { fineCurrency: 'INR', _sum: { fineAmount: money('12.50') } },
    ]);
    expect(await svc.summary()).toEqual({
      books: 200,
      members: 5,
      loansOut: 3,
      overdue: 1,
      finesCharged: [{ currency: 'INR', amount: '12.50' }],
    });
  });

  it('has no fines yet: an empty list, not zero', async () => {
    expect((await svc.summary()).finesCharged).toEqual([]);
  });

  it('keeps currencies apart, in a stable order, and drops empty sums', async () => {
    loan.groupBy.mockResolvedValue([
      { fineCurrency: 'USD', _sum: { fineAmount: money('2.00') } },
      { fineCurrency: 'INR', _sum: { fineAmount: money('9.50') } },
      { fineCurrency: 'EUR', _sum: { fineAmount: null } },
    ]);
    expect((await svc.summary()).finesCharged).toEqual([
      { currency: 'INR', amount: '9.50' },
      { currency: 'USD', amount: '2.00' },
    ]);
  });

  it('only reads: no write methods exist on the service', () => {
    expect(Object.getOwnPropertyNames(DashboardService.prototype)).toEqual([
      'constructor',
      'summary',
    ]);
  });
});
