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
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../common/auth.guard';
import { AuthUser } from '../common/auth.types';
import { PaginationDto } from '../common/pagination.dto';
import {
  CurrentUser,
  PermissionGuard,
  RequiresPermission,
} from '../common/permissions';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserService } from './users.service';
@UseGuards(AuthGuard, PermissionGuard)
@Controller('users')
export class UsersController {
  constructor(private users: UserService) {}
  @Get() @RequiresPermission('users.manage') list(@Query() q: PaginationDto) {
    return this.users.list(q);
  }
  @Post() @RequiresPermission('users.manage') create(
    @Body() dto: CreateUserDto,
  ) {
    return this.users.create(dto);
  }
  @Patch(':id') @RequiresPermission('users.manage') update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
    @CurrentUser() me: AuthUser,
  ) {
    return this.users.updateRole(id, dto, me.id);
  }
  @Delete(':id') @RequiresPermission('users.manage') remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() me: AuthUser,
  ) {
    return this.users.remove(id, me.id);
  }
}
