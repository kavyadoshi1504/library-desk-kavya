import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { ConflictError, NotFoundError } from "../common/exceptions";
import { orConflict } from "../common/or-conflict";
import { pageArgs, pageOf, sortBy } from "../common/pagination.dto";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBookDto } from "./dto/create-book.dto";
import { ListBooksDto } from "./dto/list-books.dto";
import { UpdateBookDto } from "./dto/update-book.dto";
import { IsbnLookup } from "../integrations/openlibrary/isbn-lookup";
import { CreateBookByIsbnDto } from "./dto/create-book-by-isbn.dto";
const SORTS = ['createdAt', 'title', 'category'] as const;
@Injectable()
export class BooksService {
    constructor(private prisma: PrismaService, private isbnLookup: IsbnLookup) {}
    async list(q: ListBooksDto) {
        const where: Prisma.BookWhereInput= { deletedAt: null, category: q.category, ...(q.author ? { authors: { has: q.author } } : {}) };
        const [items, total] = await Promise.all([this.prisma.book.findMany({ where, orderBy: sortBy<Prisma.BookOrderByWithRelationInput>(q, SORTS, 'createdAt'), ...pageArgs(q) }), this.prisma.book.count({ where })]);
        return pageOf(items, total, q);
    }
    async get(id: number) {
        const book = await this.prisma.book.findFirst({ where: { id , deletedAt: null } });
        if (!book) throw new NotFoundError('Book not found');
        return book;
    }
    create(dto: CreateBookDto) {
        return orConflict(this.prisma.book.create({ data: dto }), 'A book with this isbn already exists')
    }
    private onLoan(id: number) {
        return this.prisma.loan.count({ where: { bookId: id, status: 'borrowed', deletedAt: null } });
    }
    async update(id: number, dto: UpdateBookDto) {
        await this.get(id);
        if (dto.totalCopies !== undefined) {
            const out = await this.onLoan(id);
            if (dto.totalCopies < out) throw new ConflictError(`${out} copies are on loan`);
        }
        return orConflict(this.prisma.book.update({ where: { id }, data: dto }), 'A book with this isbn already exists');
    }
    async remove(id: number) {
        await this.get(id);
        if ((await this.onLoan(id)) > 0) throw new ConflictError('Book has copies on loan');
        await this.prisma.book.update({ where: { id }, data: { deletedAt: new Date() } });
        return { deleted: true };
    }
    async createByIsbn(dto: CreateBookByIsbnDto) {
        const info = await this.isbnLookup.find(dto.isbn);
        if (!info) throw new NotFoundError('ISBN not found');
        return this.create({ isbn: dto.isbn, title: info.title, authors: info.authors.length ? info.authors : ['Unknown'], category: dto.category, totalCopies: dto.totalCopies});
    }
}