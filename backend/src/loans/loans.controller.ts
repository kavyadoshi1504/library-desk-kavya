import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CreateLoanDto } from './dto/create-loan.dto';
import { ListLoansDto } from './dto/list-loans.dto';
import { LoansService } from './loans.service';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/auth.guard';
import {
  PermissionGuard,
  AnyUser,
  RequiresPermission,
  CurrentUser,
  scopeMemberId,
} from '../common/permissions';
import { AuthUser } from '../common/auth.types';
@UseGuards(AuthGuard, PermissionGuard)
@Controller('loans')
export class LoansController {
  constructor(private loans: LoansService) {}
  @Get() @AnyUser() list(@Query() q: ListLoansDto, @CurrentUser() u: AuthUser) {
    return this.loans.list(q, scopeMemberId(u));
  }
  @Get(':id') @AnyUser() get(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() u: AuthUser,
  ) {
    return this.loans.get(id, scopeMemberId(u));
  }
  @Post() @RequiresPermission('loans.manage') lend(
    @Body() dto: CreateLoanDto,
    @CurrentUser() u: AuthUser,
  ) {
    return this.loans.lend(dto, u.id);
  }
  @Post(':id/return')
  @HttpCode(200)
  @RequiresPermission('loans.manage')
  returnLoan(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() u: AuthUser,
  ) {
    return this.loans.returnLoan(id, u.id);
  }
  @Post(':id/lose') @HttpCode(200) @RequiresPermission('loans.manage') lose(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() u: AuthUser,
  ) {
    return this.loans.markLost(id, u.id);
  }
}
