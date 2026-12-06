import { Prisma } from '@prisma/client';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../common/exceptions';
import { PaginationDto } from '../common/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { MemberService } from './members.service';

describe('MemberService', () => {
  const member = {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };
  const loan = { count: jest.fn() };
  const svc = new MemberService({ member, loan } as unknown as PrismaService);
  beforeEach(() => jest.resetAllMocks());
  it('list hides deleted rows and paginates', async () => {
    member.findMany.mockResolvedValue([]);
    member.count.mockResolvedValue(0);
    await svc.list(
      Object.assign(new PaginationDto(), { page: 3, pageSize: 5 }),
    );
    expect(member.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 10,
        take: 5,
        where: { deletedAt: null },
      }),
    );
  });
  it('list refuses an unknown sort', async () => {
    await expect(
      svc.list(Object.assign(new PaginationDto(), { sort: 'email; drop' })),
    ).rejects.toThrow(ValidationError);
  });
  it('get throws NotFoundError', async () => {
    member.findFirst.mockResolvedValue(null);
    await expect(svc.get(1)).rejects.toThrow(NotFoundError);
  });
  it('create maps a duplicate email to ConflictError', async () => {
    member.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', {
        code: 'P2002',
        clientVersion: '5',
      }),
    );
    await expect(
      svc.create({
        name: 'A',
        email: 'a@b.c',
        phone: '',
      }),
    ).rejects.toThrow(ConflictError);
  });
  it('update saves for an existing member', async () => {
    member.findFirst.mockResolvedValue({ id: 1 });
    member.update.mockResolvedValue({ id: 1, name: 'N' });
    expect(await svc.update(1, { name: 'N' })).toEqual({ id: 1, name: 'N' });
  });
  it('remove refuses while books are on loan', async () => {
    member.findFirst.mockResolvedValue({ id: 1 });
    loan.count.mockResolvedValue(1);
    await expect(svc.remove(1)).rejects.toThrow(ConflictError);
  });
  it('remove soft-deletes', async () => {
    member.findFirst.mockResolvedValue({ id: 1 });
    loan.count.mockResolvedValue(0);
    member.update.mockResolvedValue({});
    await svc.remove(1);
    expect(member.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { deletedAt: expect.any(Date) },
    });
  });
});
