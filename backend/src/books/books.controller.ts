import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { BooksService } from "./books.service";
import { CreateBookDto } from "./dto/create-book.dto";
import { ListBooksDto } from "./dto/list-books.dto";
import { UpdateBookDto } from "./dto/update-book.dto";
@Controller('books')
export class BooksController {
    constructor(private books: BooksService) {}
    @Get() list(@Query() q: ListBooksDto) {
        return this.books.list(q);
    }
    @Get(':id') get(@Param('id', ParseIntPipe) id:number) {
        return this.books.get(id);
    }
    @Post() create(@Body() dto: CreateBookDto){
        return this.books.create(dto);
    }
    @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBookDto) {
        return this.books.update(id, dto);
    }
    @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) {
        return this.books.remove(id);
    }
}