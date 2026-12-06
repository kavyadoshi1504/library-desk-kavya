import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ConflictError, NotFoundError } from '../common/exceptions';
import { orConflict } from '../common/or-conflict';
import { pageArgs, pageOf, sortBy } from '../common/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { ListBooksDto } from './dto/list-books.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { IsbnLookup } from '../integrations/openlibrary/isbn-lookup';
import { CreateBookByIsbnDto } from './dto/create-book-by-isbn.dto';
import { randomUUID } from 'crypto';
import { StreamableFile } from '@nestjs/common';
import { sniffImage } from '../common/image';
import { PayloadTooLargeError, ValidationError } from '../common/exceptions';
import { FileStorage } from '../storage/file-storage';
import { SettingService } from '../settings/settings.service';
const MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};
const SORTS = ['createdAt', 'title', 'category'] as const;
@Injectable()
export class BooksService {
  constructor(
    private prisma: PrismaService,
    private isbnLookup: IsbnLookup,
    private storage: FileStorage,
    private settings: SettingService,
  ) {}
  async list(q: ListBooksDto) {
    const where: Prisma.BookWhereInput = {
      deletedAt: null,
      category: q.category,
      ...(q.author ? { authors: { has: q.author } } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        orderBy: sortBy<Prisma.BookOrderByWithRelationInput>(
          q,
          SORTS,
          'createdAt',
        ),
        ...pageArgs(q),
      }),
      this.prisma.book.count({ where }),
    ]);
    return pageOf(items, total, q);
  }
  async get(id: number) {
    const book = await this.prisma.book.findFirst({
      where: { id, deletedAt: null },
    });
    if (!book) throw new NotFoundError('Book not found');
    return book;
  }
  create(dto: CreateBookDto) {
    return orConflict(
      this.prisma.book.create({ data: dto }),
      'A book with this isbn already exists',
    );
  }
  private onLoan(id: number) {
    return this.prisma.loan.count({
      where: { bookId: id, status: 'borrowed', deletedAt: null },
    });
  }
  async update(id: number, dto: UpdateBookDto) {
    await this.get(id);
    if (dto.totalCopies !== undefined) {
      const out = await this.onLoan(id);
      if (dto.totalCopies < out)
        throw new ConflictError(`${out} copies are on loan`);
    }
    return orConflict(
      this.prisma.book.update({ where: { id }, data: dto }),
      'A book with this isbn already exists',
    );
  }
  async remove(id: number) {
    await this.get(id);
    if ((await this.onLoan(id)) > 0)
      throw new ConflictError('Book has copies on loan');
    await this.prisma.book.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { deleted: true };
  }
  async createByIsbn(dto: CreateBookByIsbnDto) {
    const info = await this.isbnLookup.find(dto.isbn);
    if (!info) throw new NotFoundError('ISBN not found');
    return this.create({
      isbn: dto.isbn,
      title: info.title,
      authors: info.authors.length ? info.authors : ['Unknown'],
      category: dto.category,
      totalCopies: dto.totalCopies,
    });
  }
  async setCover(id: number, file?: Express.Multer.File) {
    await this.get(id);
    if (!file)
      throw new ValidationError('Send the image as a multipart field "file"');
    const max = await this.settings.getNumber('cover_max_bytes');
    if (file.size > max)
      throw new PayloadTooLargeError(`Cover must be at most ${max} bytes`);
    const ext = sniffImage(file.buffer);
    if (!ext)
      throw new ValidationError('Cover must be a JPEG, PNG or WebP image');
    const key = `covers/${id}-${randomUUID()}.${ext}`;
    await this.storage.put(key, file.buffer);
    return this.prisma.book.update({ where: { id }, data: { coverPath: key } });
  }
  async cover(id: number) {
    const book = await this.get(id);
    const data = book.coverPath ? await this.storage.get(book.coverPath) : null;
    if (!book.coverPath || !data) throw new NotFoundError('No cover');
    const ext = book.coverPath.split('.').pop() ?? '';
    return new StreamableFile(data, {
      type: MIME[ext] ?? 'application/octet-stream',
    });
  }
  async lookupIsbn(isbn: string) {
    const info = await this.isbnLookup.find(isbn);
    if (!info) throw new NotFoundError('ISBN not found');
    return info;
  }
}
