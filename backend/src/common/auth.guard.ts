import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { UnauthorizedError } from './exceptions';
import './auth.types';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<Request>();
    const id = req.session.userId;
    if (!id) throw new UnauthorizedError('Not logged in');
    const u = await this.prisma.user.findUnique({
      where: { id, deletedAt: null },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
      },
    });
    if (!u) throw new UnauthorizedError('Not logged in');
    req.user = {
      id: u.id,
      email: u.email,
      role: u.role.name,
      memberId: u.memberId,
      permission: u.role.permissions.map((rp) => rp.permission.key),
    };
    return true;
  }
}
