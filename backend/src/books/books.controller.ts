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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { ListBooksDto } from './dto/list-books.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/auth.guard';
import {
  PermissionGuard,
  AnyUser,
  RequiresPermission,
} from '../common/permissions';
import { CreateBookByIsbnDto } from './dto/create-book-by-isbn.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { LookupIsbnDto } from './dto/lookup-isbn.dto';
const HARD_CEILING = 10 * 1024 * 1024;
@UseGuards(AuthGuard, PermissionGuard)
@Controller('books')
export class BooksController {
  constructor(private books: BooksService) {}
  @Get() @AnyUser() list(@Query() q: ListBooksDto) {
    return this.books.list(q);
  }
  @Get('lookup') @RequiresPermission('books.edit') lookup(
    @Query() q: LookupIsbnDto,
  ) {
    return this.books.lookupIsbn(q.isbn);
  }
  @Get(':id') @AnyUser() get(@Param('id', ParseIntPipe) id: number) {
    return this.books.get(id);
  }
  @Post() @RequiresPermission('books.edit') create(@Body() dto: CreateBookDto) {
    return this.books.create(dto);
  }
  @Patch(':id') @RequiresPermission('books.edit') update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBookDto,
  ) {
    return this.books.update(id, dto);
  }
  @Delete(':id') @RequiresPermission('books.edit') remove(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.books.remove(id);
  }
  @Post('by-isbn') @RequiresPermission('books.edit') createByIsbn(
    @Body() dto: CreateBookByIsbnDto,
  ) {
    return this.books.createByIsbn(dto);
  }
  @Post(':id/cover')
  @RequiresPermission('books.edit')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: HARD_CEILING } }),
  )
  setCover(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.books.setCover(id, file);
  }
  @Get(':id/cover') @AnyUser() cover(@Param('id', ParseIntPipe) id: number) {
    return this.books.cover(id);
  }
}
