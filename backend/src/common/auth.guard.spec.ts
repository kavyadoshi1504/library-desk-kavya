import { ExecutionContext } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthGuard } from './auth.guard';
import { UnauthorizedError } from './exceptions';
describe('AuthGuard', () => {
  const user = { findUnique: jest.fn() };
  const guard = new AuthGuard({ user } as unknown as PrismaService);
  const run = (req: object) =>
    guard.canActivate({
      switchToHttp: () => ({ getRequest: () => req }),
    } as unknown as ExecutionContext);
  beforeEach(() => jest.resetAllMocks());
  it('401 with no session', async () => {
    await expect(run({ session: {} })).rejects.toThrow(UnauthorizedError);
  });
  it('401 when the user was deleted', async () => {
    user.findUnique.mockResolvedValue(null);
    await expect(run({ session: { userId: 1 } })).rejects.toThrow(
      UnauthorizedError,
    );
  });
  it('loads the role and permissions fresh and sets req.user', async () => {
    user.findUnique.mockResolvedValue({
      id: 1,
      email: 'a@b.c',
      memberId: null,
      role: {
        name: 'librarian',
        permissions: [{ permission: { key: 'books.edit' } }],
      },
    });
    const req: {
      session: { userId: number };
      user?: { permission: string[]; role: string };
    } = { session: { userId: 1 } };
    expect(await run(req)).toBe(true);
    expect(req.user).toMatchObject({
      role: 'librarian',
      permission: ['books.edit'],
    });
  });
});
