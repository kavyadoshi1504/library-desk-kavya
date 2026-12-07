import { Prisma } from '@prisma/client';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../common/exceptions';
import { PaginationDto } from '../common/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { UserService } from './users.service';

describe('UserService', () => {
  const user = {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };
  const role = { findUniqueOrThrow: jest.fn() };
  const svc = new UserService({ user, role } as unknown as PrismaService);
  const row = {
    id: 2,
    email: 'l@x.t',
    createdAt: new Date(),
    role: { name: 'librarian' },
  };
  beforeEach(() => jest.resetAllMocks());

  it('list shows only live staff, paginates, and never returns a hash', async () => {
    user.findMany.mockResolvedValue([row]);
    user.count.mockResolvedValue(1);
    const r = await svc.list(
      Object.assign(new PaginationDto(), { page: 2, pageSize: 5 }),
    );
    expect(user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 5,
        take: 5,
        where: {
          deletedAt: null,
          role: { name: { in: ['admin', 'librarian'] } },
        },
      }),
    );
    expect(r.items[0]).toEqual({
      id: 2,
      email: 'l@x.t',
      role: 'librarian',
      createdAt: row.createdAt,
    });
  });
  it('list refuses an unknown sort', async () => {
    await expect(
      svc.list(Object.assign(new PaginationDto(), { sort: 'password_hash' })),
    ).rejects.toThrow(ValidationError);
  });
  it('create stores a bcrypt hash, not the password', async () => {
    role.findUniqueOrThrow.mockResolvedValue({ id: 5 });
    user.create.mockResolvedValue(row);
    await svc.create({
      email: 'l@x.t',
      password: 'long-password-1',
      role: 'librarian',
    });
    const data = user.create.mock.calls[0][0].data;
    expect(data.roleId).toBe(5);
    expect(data.passwordHash).not.toBe('long-password-1');
    expect(data.passwordHash).toMatch(/^\$2[aby]\$/);
  });
  it('create maps a duplicate email to ConflictError', async () => {
    role.findUniqueOrThrow.mockResolvedValue({ id: 5 });
    user.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', {
        code: 'P2002',
        clientVersion: '5',
      }),
    );
    await expect(
      svc.create({
        email: 'l@x.t',
        password: 'long-password-1',
        role: 'admin',
      }),
    ).rejects.toThrow(ConflictError);
  });
  it('updateRole refuses to change your own role', async () => {
    await expect(svc.updateRole(1, { role: 'librarian' }, 1)).rejects.toThrow(
      ConflictError,
    );
    expect(user.update).not.toHaveBeenCalled();
  });
  it('updateRole throws NotFoundError for an unknown or non-staff user', async () => {
    user.findFirst.mockResolvedValue(null);
    await expect(svc.updateRole(9, { role: 'admin' }, 1)).rejects.toThrow(
      NotFoundError,
    );
  });
  it('updateRole saves the new role', async () => {
    user.findFirst.mockResolvedValue(row);
    role.findUniqueOrThrow.mockResolvedValue({ id: 7 });
    user.update.mockResolvedValue({ ...row, role: { name: 'admin' } });
    const r = await svc.updateRole(2, { role: 'admin' }, 1);
    expect(user.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 2 }, data: { roleId: 7 } }),
    );
    expect(r.role).toBe('admin');
  });
  it('remove refuses to revoke yourself', async () => {
    await expect(svc.remove(1, 1)).rejects.toThrow(ConflictError);
    expect(user.update).not.toHaveBeenCalled();
  });
  it('remove throws NotFoundError when missing', async () => {
    user.findFirst.mockResolvedValue(null);
    await expect(svc.remove(9, 1)).rejects.toThrow(NotFoundError);
  });
  it('remove soft-deletes', async () => {
    user.findFirst.mockResolvedValue(row);
    user.update.mockResolvedValue(row);
    expect(await svc.remove(2, 1)).toEqual({ deleted: true });
    expect(user.update).toHaveBeenCalledWith({
      where: { id: 2 },
      data: { deletedAt: expect.any(Date) },
    });
  });
});
