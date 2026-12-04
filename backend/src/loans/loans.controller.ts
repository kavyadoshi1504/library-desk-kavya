import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post, Query } from "@nestjs/common";
import { CreateLoanDto } from "./dto/create-loan.dto";
import { ListLoansDto } from "./dto/list-loans.dto";
import { LoansService } from "./loans.service";
@Controller('loans')
export class LoansController {
    constructor(private loans: LoansService) {}
    @Get() list(@Query() q: ListLoansDto) {
        return this.loans.list(q);
    }
    @Get(':id') get(@Param('id', ParseIntPipe) id: number) {
        return this.loans.get(id);
    }
    @Post() lend(@Body() dto: CreateLoanDto) {
        return this.loans.lend(dto);
    }
    @Post(':id/return') @HttpCode(200) returnLoan(@Param('id', ParseIntPipe) id: number) {
        return this.loans.returnLoan(id);
    }
    @Post(':id/lose') @HttpCode(200) lose(@Param('id', ParseIntPipe) id: number) {
        return this.loans.markLost(id);
    }
}