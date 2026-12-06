import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ValidationError } from './exceptions';
import { pageArgs, PaginationDto, sortBy } from './pagination.dto';
const check = (o: object) => validate(plainToInstance(PaginationDto, o));
describe('PaginationDto', () => {
  it('defaults to page 1, size 20, newest first', async () => {
    const p = plainToInstance(PaginationDto, {});
    expect(await validate(p)).toHaveLength(0);
    expect([p.page, p.pageSize, p.order]).toEqual([1, 20, 'desc']);
  });
  it('accepts the maximum of 100', async () => {
    expect(await check({ pageSize: '100' })).toHaveLength(0);
  });
  it('rejects 101, 0 and page 0', async () => {
    expect((await check({ pageSize: '101' })).length).toBeGreaterThan(0);
    expect((await check({ pageSize: '0' })).length).toBeGreaterThan(0);
    expect((await check({ page: '0' })).length).toBeGreaterThan(0);
  });
  it('pageArgs turns page and size into skip and take', () => {
    expect(
      pageArgs(Object.assign(new PaginationDto(), { page: 3, pageSize: 10 })),
    ).toEqual({ skip: 20, take: 10 });
  });
});
describe('sortBy', () => {
  const allowed = ['createdAt', 'title'] as const;
  it('accepts a whitelisted field, in snake_case too', () => {
    expect(
      sortBy(
        Object.assign(new PaginationDto(), {
          sort: 'created_at',
          order: 'asc',
        }),
        allowed,
        'title',
      ),
    ).toEqual({ createdAt: 'asc' });
  });
  it('rejects anything else', () => {
    expect(() =>
      sortBy(
        Object.assign(new PaginationDto(), { sort: 'password' }),
        allowed,
        'title',
      ),
    ).toThrow(ValidationError);
  });
});
