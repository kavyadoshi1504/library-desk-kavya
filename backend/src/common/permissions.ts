import { createParamDecorator, CanActivate, ExecutionContext, Injectable, SetMetadata } from "@nestjs/common";
import { Request } from "express";
import { Reflector } from "@nestjs/core";
import { AuthUser } from "./auth.types";
import { ForbiddenError} from "./exceptions";
const PERM = 'permission';
const ANY = 'any_user';
export const RequiresPermission = (key: string) => SetMetadata(PERM, key);
export const AnyUser = () => SetMetadata(ANY, true);
export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<Request>().user);
export const scopeMemberId = (u: AuthUser): number | undefined =>u.permission.includes('loans.manage') ? undefined : u.memberId ?? undefined;
@Injectable()
export class PermissionGuard implements CanActivate {
    constructor(private reflector: Reflector) {}
    canActivate(ctx: ExecutionContext) {
        const targets = [ctx.getHandler(), ctx.getClass()];
        if (this.reflector.getAllAndOverride<boolean>(ANY, targets)) return true;
        const need = this.reflector.getAllAndOverride<string>(PERM, targets);
        const user = ctx.switchToHttp().getRequest<Request>().user;
        if (need && user?.permission.includes(need)) return true;
        throw new ForbiddenError();
    }
}