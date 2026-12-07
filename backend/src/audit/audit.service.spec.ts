import { ValidationError } from '../common/exceptions';
import { PaginationDto } from '../common/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from './audit.service';
import { ListAuditDto } from './dto/list-audit.dto';

describe('AuditService', () => {
  const loanEvent = { findMany: jest.fn(), count: jest.fn() };
  const svc = new AuditService({ loanEvent } as unknown as PrismaService);
  const q = (o: Partial<ListAuditDto> = {}) =>
    Object.assign(new PaginationDto(), o) as ListAuditDto;
  const row = (o: Record<string, unknown> = {}) => ({
    id: 1,
    loanId: 10,
    fromStatus: null,
    toStatus: 'borrowed',
    createdAt: new Date('2026-12-07T00:00:00Z'),
    actor: { id: 2, email: 'lib@x.test', role: { name: 'librarian' } },
    loan: {
      book: { id: 5, title: 'Dune' },
      member: { id: 6, name: 'Asha' },
    },
    ...o,
  });
  beforeEach(() => {
    jest.resetAllMocks();
    loanEvent.findMany.mockResolvedValue([]);
    loanEvent.count.mockResolvedValue(0);
  });

  it('lists newest first with an id tie-break and paginates', async () => {
    await svc.list(q({ page: 3, pageSize: 5 }));
    expect(loanEvent.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 10,
        take: 5,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      }),
    );
  });

  it('sorting by id does not repeat the id key', async () => {
    await svc.list(q({ sort: 'id', order: 'asc' }));
    expect(loanEvent.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: [{ id: 'asc' }] }),
    );
  });

  it('refuses an unknown sort', async () => {
    await expect(svc.list(q({ sort: 'actor; drop' }))).rejects.toThrow(
      ValidationError,
    );
  });

  it('turns filters into a where clause', async () => {
    await svc.list(
      q({
        action: 'lent',
        loanId: 10,
        memberId: 6,
        actorUserId: 2,
        from: '2026-12-01T00:00:00Z',
        to: '2026-12-08T00:00:00Z',
      }),
    );
    expect(loanEvent.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          toStatus: 'borrowed',
          loanId: 10,
          actorUserId: 2,
          loan: { memberId: 6 },
          createdAt: {
            gte: new Date('2026-12-01T00:00:00Z'),
            lte: new Date('2026-12-08T00:00:00Z'),
          },
        },
      }),
    );
  });

  it('maps rows to who, what, which book and member, and when', async () => {
    loanEvent.findMany.mockResolvedValue([
      row(),
      row({ id: 2, fromStatus: 'borrowed', toStatus: 'returned' }),
      row({ id: 3, fromStatus: 'borrowed', toStatus: 'lost', actor: null }),
    ]);
    loanEvent.count.mockResolvedValue(3);
    const r = await svc.list(q());
    expect(r.total).toBe(3);
    expect(r.items.map((i) => i.action)).toEqual(['lent', 'returned', 'lost']);
    expect(r.items[0]).toMatchObject({
      loanId: 10,
      actor: { id: 2, email: 'lib@x.test', role: 'librarian' },
      book: { id: 5, title: 'Dune' },
      member: { id: 6, name: 'Asha' },
    });
    expect(r.items[2].actor).toBeNull();
  });

  it('never selects a password hash', async () => {
    await svc.list(q());
    const arg = loanEvent.findMany.mock.calls[0][0] as { select: unknown };
    expect(JSON.stringify(arg.select)).not.toMatch(/password/i);
  });

  it('only reads: no write methods exist on the service', () => {
    expect(Object.getOwnPropertyNames(AuditService.prototype)).toEqual([
      'constructor',
      'list',
    ]);
  });
});
