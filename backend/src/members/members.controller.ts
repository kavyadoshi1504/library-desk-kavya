import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { PaginationDto } from "../common/pagination.dto";
import { CreateMemberDto } from "./dto/create-member.dto";
import { UpdateMemberDto } from "./dto/update-member.dto";
import { MemberService } from "./members.service";
@Controller('members')
export class MembersController {
    constructor(private members: MemberService) {}
    @Get() list(@Query() q: PaginationDto) {
        return this.members.list(q);
    }
    @Get(':id') get(@Param('id', ParseIntPipe) id: number) {
        return this.members.get(id);
    }
    @Post() create(@Body() dto: CreateMemberDto) {
        return this.members.create(dto);
    }
    @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMemberDto) {
        return this.members.update(id, dto);
    }
    @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) {
        return this.members.remove(id);
    }
}