import { Prisma } from '@prisma/client';
import { StreamableFile } from '@nestjs/common';
import {
  ConflictError,
  NotFoundError,
  PayloadTooLargeError,
  ValidationError,
} from '../common/exceptions';
import { FakeIsbnLookup } from '../integrations/openlibrary/fake-isbn-lookup';
import { PrismaService } from '../prisma/prisma.service';
import { SettingService } from '../settings/settings.service';
import { FileStorage } from '../storage/file-storage';
import { BooksService } from './books.service';
import { ListBooksDto } from './dto/list-books.dto';
const PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
]);
const file = (buffer: Buffer) =>
  ({ buffer, size: buffer.length }) as Express.Multer.File;
describe('BooksService', () => {
  const book = {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };
  const loan = { count: jest.fn() };
  const storage = {
    put: jest.fn(),
    get: jest.fn(),
  };
  const settings = { getNumber: jest.fn() };
  const svc = new BooksService(
    { book, loan } as unknown as PrismaService,
    new FakeIsbnLookup(),
    storage as unknown as FileStorage,
    settings as unknown as SettingService,
  );
  const found = { id: 1, coverPath: null };
  beforeEach(() => jest.resetAllMocks);
  it('list hides soft-deleted rows and paginates', async () => {
    book.findMany.mockResolvedValue([]);
    book.count.mockResolvedValue(0);
    await svc.list(
      Object.assign(new ListBooksDto(), { page: 2, pageSize: 10 }),
    );
    expect(book.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 10,
        take: 10,
        where: expect.objectContaining({ deletedAt: null }),
      }),
    );
  });
  it('list refuses a sort field that is not whitelisted', async () => {
    await expect(
      svc.list(Object.assign(new ListBooksDto(), { sort: 'password' })),
    ).rejects.toThrow(ValidationError);
  });
  it('get filters deleted_at and throws NotFoundError', async () => {
    book.findFirst.mockResolvedValue(null);
    await expect(svc.get(9)).rejects.toThrow(NotFoundError);
    expect(book.findFirst).toHaveBeenCalledWith({
      where: { id: 9, deletedAt: null },
    });
  });
  it('create returns the book, and a duplicate ISBN becomes ConflictError', async () => {
    book.create.mockResolvedValueOnce({ id: 1 });
    expect(await svc.create({ title: 'T', authors: ['A'] })).toEqual({ id: 1 });
    book.create.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError('dup', {
        code: 'P2002',
        clientVersion: '5',
      }),
    );
    await expect(svc.create({ title: 'T', authors: ['A'] })).rejects.toThrow(
      ConflictError,
    );
  });
  it('update refuses fewer copies than are on loan', async () => {
    book.findFirst.mockResolvedValue(found);
    loan.count.mockResolvedValue(2);
    await expect(svc.update(1, { totalCopies: 1 })).rejects.toThrow(
      ConflictError,
    );
  });
  it(' update saves when copies are enough', async () => {
    book.findFirst.mockResolvedValue(found);
    loan.count.mockResolvedValue(1);
    book.update.mockResolvedValue({ id: 1 });
    expect(await svc.update(1, { totalCopies: 3 })).toEqual({ id: 1 });
  });
  it('update throws NotFoundError for a missing book', async () => {
    book.findFirst.mockResolvedValue(null);
    await expect(svc.update(1, { title: 'x' })).rejects.toThrow(NotFoundError);
  });
  it(' remove refuses a book that is on loan', async () => {
    book.findFirst.mockResolvedValue(found);
    loan.count.mockResolvedValue(1);
    await expect(svc.remove(1)).rejects.toThrow(ConflictError);
  });
  it(' remove soft-deletes', async () => {
    book.findFirst.mockResolvedValue(found);
    loan.count.mockResolvedValue(0);
    book.update.mockResolvedValue({});
    expect(await svc.remove(1)).toEqual({ deleted: true });
    expect(book.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { deletedAt: expect.any(Date) },
    });
  });
  it('createByIsbn throws NotFoundError for an unknown ISBN', async () => {
    await expect(svc.createByIsbn({ isbn: '9870000000002' })).rejects.toThrow(
      NotFoundError,
    );
  });
  it('setCover requires a file', async () => {
    book.findFirst.mockResolvedValue(found);
    await expect(svc.setCover(1, undefined)).rejects.toThrow(ValidationError);
  });
  it('setCover refuses a file over the size setting', async () => {
    book.findFirst.mockResolvedValue(found);
    settings.getNumber.mockResolvedValue(5);
    await expect(svc.setCover(1, file(PNG))).rejects.toThrow(
      PayloadTooLargeError,
    );
  });
  it('setCover decides the type by content, not name', async () => {
    book.findFirst.mockResolvedValue(found);
    settings.getNumber.mockResolvedValue(1000);
    await expect(
      svc.setCover(1, file(Buffer.from('this is plain text not an image'))),
    ).rejects.toThrow(ValidationError);
  });
  it('setCover stores a real PNG under a random key', async () => {
    book.findFirst.mockResolvedValue(found);
    settings.getNumber.mockResolvedValue(1000);
    book.update.mockResolvedValue({});
    await svc.setCover(1, file(PNG));
    expect(storage.put).toHaveBeenCalledWith(
      expect.stringMatching(/^covers\/1-.+\.png$/),
      PNG,
    );
  });
  it('cover throws NotFoundError when there is none and returns the bytes when there is', async () => {
    book.findFirst.mockResolvedValue(found);
    await expect(svc.cover(1)).rejects.toThrow(NotFoundError);
    book.findFirst.mockResolvedValue({ id: 1, coverPath: 'covers/1-x.png' });
    storage.get.mockResolvedValue(PNG);
    expect(await svc.cover(1)).toBeInstanceOf(StreamableFile);
  });
});
