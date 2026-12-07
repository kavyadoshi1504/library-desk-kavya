import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { ConflictError, NotFoundError } from '../common/exceptions';
import { orConflict } from '../common/or-conflict';
import {
  PaginationDto,
  pageArgs,
  pageOf,
  sortBy,
} from '../common/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto, STAFF_ROLES } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
const SORTS = ['createdAt', 'email'] as const;
const DUP = 'A user with this email already exists';
// never select password_hash
const select = {
  id: true,
  email: true,
  createdAt: true,
  role: { select: { name: true } },
} as const;
const view = (u: {
  id: number;
  email: string;
  createdAt: Date;
  role: { name: string };
}) => ({ id: u.id, email: u.email, role: u.role.name, createdAt: u.createdAt });
const staff = (id?: number) => ({
  ...(id === undefined ? {} : { id }),
  deletedAt: null,
  role: { name: { in: [...STAFF_ROLES] } },
});
@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}
  async list(q: PaginationDto) {
    const where = staff();
    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select,
        orderBy: sortBy<Prisma.UserOrderByWithRelationInput>(
          q,
          SORTS,
          'createdAt',
        ),
        ...pageArgs(q),
      }),
      this.prisma.user.count({ where }),
    ]);
    return pageOf(items.map(view), total, q);
  }
  private async get(id: number) {
    const u = await this.prisma.user.findFirst({ where: staff(id), select });
    if (!u) throw new NotFoundError('User not found');
    return u;
  }
  async create(dto: CreateUserDto) {
    const role = await this.prisma.role.findUniqueOrThrow({
      where: { name: dto.role },
    });
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const u = await orConflict(
      this.prisma.user.create({
        data: { email: dto.email, passwordHash, roleId: role.id },
        select,
      }),
      DUP,
    );
    return view(u);
  }
  async updateRole(id: number, dto: UpdateUserDto, actorId: number) {
    if (id === actorId)
      throw new ConflictError('You cannot change your own role');
    await this.get(id);
    const role = await this.prisma.role.findUniqueOrThrow({
      where: { name: dto.role },
    });
    const u = await this.prisma.user.update({
      where: { id },
      data: { roleId: role.id },
      select,
    });
    return view(u);
  }
  async remove(id: number, actorId: number) {
    if (id === actorId)
      throw new ConflictError('You cannot revoke your own access');
    await this.get(id);
    await this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { deleted: true };
  }
}
