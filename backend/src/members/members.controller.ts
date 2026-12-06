import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { PaginationDto } from '../common/pagination.dto';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { MemberService } from './members.service';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/auth.guard';
import { PermissionGuard, RequiresPermission } from '../common/permissions';
@UseGuards(AuthGuard, PermissionGuard)
@Controller('members')
export class MembersController {
  constructor(private members: MemberService) {}
  @Get() @RequiresPermission('loans.manage') list(@Query() q: PaginationDto) {
    return this.members.list(q);
  }
  @Get(':id') @RequiresPermission('loans.manage') get(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.members.get(id);
  }
  @Post() @RequiresPermission('loans.manage') create(
    @Body() dto: CreateMemberDto,
  ) {
    return this.members.create(dto);
  }
  @Patch(':id') @RequiresPermission('loans.manage') update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMemberDto,
  ) {
    return this.members.update(id, dto);
  }
  @Delete(':id') @RequiresPermission('loans.manage') remove(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.members.remove(id);
  }
}
