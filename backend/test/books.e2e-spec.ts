import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { Agent, API, createApp, login, PNG } from './helpers';
describe('books routes', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let lib: Agent;
  let member: Agent;
  let id: number;
  const ISBN = '9780134685991';
  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
    lib = await login(app, 'librarian@library.test');
    member = await login(app, 'member@library.test');
    await prisma.book.updateMany({
      where: { isbn: ISBN },
      data: { deletedAt: new Date() },
    });
  });
  afterAll(async () => {
    await prisma.book.updateMany({
      where: { isbn: ISBN },
      data: { deletedAt: new Date() },
    });
    await app.close();
  });
  it('401 without a session', () =>
    request(app.getHttpServer()).get(`${API}/books`).expect(401));
  it('GET /books paginates', async () => {
    const r = await member.get(`${API}/books?page_size=2`).expect(200);
    expect(r.body.data.items.length).toBeLessThanOrEqual(2);
    expect(r.body.data.page_size).toBe(2);
  });
  it('GET /books refuses page_size 101 (400) and an unknown sort (422)', async () => {
    await member.get(`${API}/books?page_size=101`).expect(400);
    await member.get(`${API}/books?sort=password`).expect(422);
  });
  it('POST /books: librarian 201, member 403', async () => {
    await member
      .post(`${API}/books`)
      .send({ title: 'X', authors: ['Y'] })
      .expect(403);
    const r = await lib
      .post(`${API}/books`)
      .send({ title: 'E2E', authors: ['Me'], total_copies: 2 })
      .expect(201);
    id = r.body.data.id;
    expect(r.body.data.total_copies).toBe(2);
  });
  it('POST /books rejects unknown fields (422/400)', async () => {
    await lib
      .post(`${API}/books`)
      .send({ title: 'X', authors: ['Y'], hack: 1 })
      .expect(400);
  });
  it('GET /books/:id', async () => {
    await member.get(`${API}/books/${id}`).expect(200);
    await member.get(`${API}/books/99999999`).expect(404);
  });
  it('PATCH /books/:id', async () => {
    const r = await lib
      .patch(`${API}/books/${id}`)
      .send({ title: 'E2E 2' })
      .expect(200);
    expect(r.body.data.title).toBe('E2E 2');
    await member.patch(`${API}/books/${id}`).send({ title: 'no' }).expect(403);
  });
  it('POST /books/by-isbn fills title and authors, and 404s for an unknown ISBN', async () => {
    const r = await lib
      .post(`${API}/books/by-isbn`)
      .send({ isbn: ISBN })
      .expect(201);
    expect(r.body.data.title).toBe('Effective Java');
    await lib
      .post(`${API}/books/by-isbn`)
      .send({ isbn: '9780140328721' })
      .expect(404);
  });
  it('POST and GET /books/:id/cover: PNG accepted, text renamed .jpg refused', async () => {
    await lib
      .post(`${API}/books/${id}/cover`)
      .attach('file', PNG, 'c.png')
      .expect(201);
    const r = await member.get(`${API}/books/${id}/cover`).expect(200);
    expect(r.headers['content-type']).toMatch(/image\/png/);
    await lib
      .post(`${API}/books/${id}/cover`)
      .attach('file', Buffer.from('not an image at all'), 'fake.jpg')
      .expect(422);
    await lib.post(`${API}/books/${id}/cover`).expect(422);
  });
  it('DELETE /books/:id soft-deletes, and the book is then 404', async () => {
    await member.delete(`${API}/books/${id}`).expect(403);
    await lib.delete(`${API}/books/${id}`).expect(200);
    await lib.get(`${API}/books/${id}`).expect(404);
  });
});
