import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthUser } from './auth.types';
import { ForbiddenError } from './exceptions';
import {
  AnyUser,
  PermissionGuard,
  RequiresPermission,
  scopeMemberId,
} from './permissions';
class Routes {
  @AnyUser() open() {}
  @RequiresPermission('books.edit') edit() {}
  undecorated() {}
}
const user = (
  permission: string[],
  memberId: number | null = null,
): AuthUser => ({ id: 1, email: 'a@b.c', role: 'r', memberId, permission });
const ctx = (u: AuthUser | undefined, handler: () => void) =>
  ({
    getHandler: () => handler,
    getClass: () => Routes,
    switchToHttp: () => ({ getRequest: () => ({ user: u }) }),
  }) as unknown as ExecutionContext;
describe('PermissionGuard', () => {
  const guard = new PermissionGuard(new Reflector());
  it('lets any signed-in user through an AnyUser route', () => {
    expect(guard.canActivate(ctx(user([]), Routes.prototype.open))).toBe(true);
  });
  it('passes when the user holds the permission', () => {
    expect(
      guard.canActivate(ctx(user(['books.edit']), Routes.prototype.edit)),
    ).toBe(true);
  });
  it('403 when the permission is missing', () => {
    expect(() =>
      guard.canActivate(ctx(user(['loans.manage']), Routes.prototype.edit)),
    ).toThrow(ForbiddenError);
  });
  it('denies by default: a route with no decorator is refused', () => {
    expect(() =>
      guard.canActivate(
        ctx(user(['books.edit']), Routes.prototype.undecorated),
      ),
    ).toThrow(ForbiddenError);
  });
});
describe('scopeMemberId', () => {
  it('staff with loans.manage see everything', () => {
    expect(scopeMemberId(user(['loans.manage']))).toBeUndefined();
  });
  it('a member is scoped to their own id', () => {
    expect(scopeMemberId(user([], 7))).toBe(7);
  });
  it('a user with no member matches nothing, never everything', () => {
    expect(scopeMemberId(user([], null))).toBe(0);
  });
});
