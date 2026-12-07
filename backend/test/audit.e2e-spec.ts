import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { API, Agent, createApp, login } from './helpers';

describe('audit routes', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let lib: Agent;
  let admin: Agent;
  let member: Agent;
  const stamp = Date.now();

  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
    lib = await login(app, 'librarian@library.test');
    admin = await login(app, 'admin@library.test');
    member = await login(app, 'member@library.test');
  });
  afterAll(() => app.close());

  it('GET /audit: signed out 401, member 403, librarian and admin 200', async () => {
    await request(app.getHttpServer()).get(`${API}/audit`).expect(401);
    await member.get(`${API}/audit`).expect(403);
    await lib.get(`${API}/audit`).expect(200);
    const r = await admin.get(`${API}/audit`).expect(200);
    expect(r.body.data).toEqual(
      expect.objectContaining({
        items: expect.any(Array),
        total: expect.any(Number),
        page: 1,
        page_size: 20,
      }),
    );
  });

  it('records who lent and returned a book, newest first', async () => {
    const book = await prisma.book.create({
      data: { title: `Audit-${stamp}`, authors: ['A'] },
    });
    const m = await prisma.member.create({
      data: { name: 'Audit Person', email: `audit-${stamp}@t.test` },
    });
    const loan = await lib
      .post(`${API}/loans`)
      .send({ book_id: book.id, member_id: m.id })
      .expect(201);
    const id = loan.body.data.id;
    await lib.post(`${API}/loans/${id}/return`).expect(200);

    const r = await lib.get(`${API}/audit?loan_id=${id}`).expect(200);
    expect(r.body.data.total).toBe(2);
    const [newest, oldest] = r.body.data.items;
    expect(newest).toMatchObject({
      action: 'returned',
      actor: { email: 'librarian@library.test', role: 'librarian' },
      book: { id: book.id, title: `Audit-${stamp}` },
      member: { id: m.id, name: 'Audit Person' },
    });
    expect(oldest.action).toBe('lent');
    expect(JSON.stringify(r.body)).not.toMatch(/password/i);
  });

  it('filters by member, action and actor', async () => {
    const m = await prisma.member.findFirstOrThrow({
      where: { email: `audit-${stamp}@t.test` },
    });
    const byMember = await lib
      .get(`${API}/audit?member_id=${m.id}`)
      .expect(200);
    expect(byMember.body.data.total).toBe(2);
    const lent = await lib
      .get(`${API}/audit?member_id=${m.id}&action=lent`)
      .expect(200);
    expect(lent.body.data.total).toBe(1);
    const other = await lib
      .get(`${API}/audit?member_id=${m.id}&actor_user_id=99999999`)
      .expect(200);
    expect(other.body.data.total).toBe(0);
  });

  it('rejects bad input: unknown sort 422, bad action or page size 400', async () => {
    await lib.get(`${API}/audit?sort=actor`).expect(422);
    await lib.get(`${API}/audit?action=stolen`).expect(400);
    await lib.get(`${API}/audit?page_size=1000`).expect(400);
    await lib.get(`${API}/audit?from=yesterday`).expect(400);
  });

  it('is read-only: there is no way to write to audit', async () => {
    await admin.post(`${API}/audit`).send({}).expect(404);
    await admin.patch(`${API}/audit/1`).send({}).expect(404);
    await admin.delete(`${API}/audit/1`).expect(404);
  });
});
