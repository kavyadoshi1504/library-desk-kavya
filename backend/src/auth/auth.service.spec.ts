import * as bcrypt from 'bcrypt';
import { Request } from 'express';
import { UnauthorizedError } from '../common/exceptions';
import { PrismaService } from '../prisma/prisma.service';
import { SettingService } from '../settings/settings.service';
import { AuthService } from './auth.service';
describe('AuthService.login', () => {
  const user = { findFirst: jest.fn(), update: jest.fn() };
  const settings = { getNumber: jest.fn() };
  const svc = new AuthService(
    { user } as unknown as PrismaService,
    settings as unknown as SettingService,
  );
  const hash = bcrypt.hashSync('right-pass', 4);
  const row = (extra = {}) => ({
    id: 1,
    email: 'a@b.c',
    passwordHash: hash,
    lockedUntil: null,
    role: { name: 'member' },
    ...extra,
  });
  const req = () =>
    ({
      session: { regenerate: (cb: (e?: Error) => void) => cb() },
    }) as unknown as Request;
  beforeEach(() => {
    jest.resetAllMocks();
    settings.getNumber.mockImplementation(async (k: string) =>
      k === 'max_login_failures' ? 5 : 15,
    );
  });
  it('rejects an unknown email', async () => {
    user.findFirst.mockResolvedValue(null);
    await expect(
      svc.login({ email: 'x@y.z', password: 'p' }, req()),
    ).rejects.toThrow(UnauthorizedError);
  });
  it('rejects while the account is locked, even with the right password', async () => {
    user.findFirst.mockResolvedValue(
      row({ lockedUntil: new Date(Date.now() + 60_000) }),
    );
    await expect(
      svc.login({ email: 'a@b.c', password: 'right-pass' }, req()),
    ).rejects.toThrow('locked');
  });
  it('counts a wrong password', async () => {
    user.findFirst.mockResolvedValue(row());
    user.update.mockResolvedValue({ failedLoginCount: 1 });
    await expect(
      svc.login({ email: 'a@b.c', password: 'wrong' }, req()),
    ).rejects.toThrow(UnauthorizedError);
    expect(user.update).toHaveBeenCalledTimes(1);
  });
  it('locks at the limit from settings', async () => {
    user.findFirst.mockResolvedValue(row());
    user.update
      .mockResolvedValueOnce({ failedLoginCount: 5 })
      .mockResolvedValueOnce({});
    await expect(
      svc.login({ email: 'a@b.c', password: 'wrong' }, req()),
    ).rejects.toThrow(UnauthorizedError);
    expect(user.update).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: { failedLoginCount: 0, lockedUntil: expect.any(Date) },
      }),
    );
  });
  it('signs in, clears the counter and stores the user id in a fresh session', async () => {
    user.findFirst.mockResolvedValue(row());
    user.update.mockResolvedValue({});
    const r = req();
    expect(
      await svc.login({ email: 'a@b.c', password: 'right-pass' }, r),
    ).toEqual({ id: 1, email: 'a@b.c', role: 'member' });
    expect(r.session.userId).toBe(1);
    expect(user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { failedLoginCount: 0, lockedUntil: null },
    });
  });
});
