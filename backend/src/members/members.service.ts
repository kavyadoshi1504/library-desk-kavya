import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ConflictError, NotFoundError } from '../common/exceptions';
import { orConflict } from '../common/or-conflict';
import {
  PaginationDto,
  pageArgs,
  pageOf,
  sortBy,
} from '../common/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
const SORTS = ['createdAt', 'name'] as const;
const DUP = 'A member with this email already exists';
@Injectable()
export class MemberService {
  constructor(private prisma: PrismaService) {}
  async list(q: PaginationDto) {
    const where = { deletedAt: null };
    const [items, total] = await Promise.all([
      this.prisma.member.findMany({
        where,
        orderBy: sortBy<Prisma.MemberOrderByWithRelationInput>(
          q,
          SORTS,
          'createdAt',
        ),
        ...pageArgs(q),
      }),
      this.prisma.member.count({ where }),
    ]);
    return pageOf(items, total, q);
  }
  async get(id: number) {
    const m = await this.prisma.member.findFirst({
      where: { id, deletedAt: null },
    });
    if (!m) throw new NotFoundError('Member not found');
    return m;
  }
  create(dto: CreateMemberDto) {
    return orConflict(this.prisma.member.create({ data: dto }), DUP);
  }
  async update(id: number, dto: UpdateMemberDto) {
    await this.get(id);
    return orConflict(
      this.prisma.member.update({ where: { id }, data: dto }),
      DUP,
    );
  }
  async remove(id: number) {
    await this.get(id);
    const out = await this.prisma.loan.count({
      where: { memberId: id, status: 'borrowed', deletedAt: null },
    });
    if (out > 0) throw new ConflictError('Member has books on loan');
    await this.prisma.member.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { deleted: true };
  }
}
