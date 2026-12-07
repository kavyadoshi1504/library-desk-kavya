import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { API, Agent, createApp, login } from './helpers';

describe('dashboard route', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let lib: Agent;
  let admin: Agent;
  let member: Agent;
  const stamp = Date.now();
  const DAY = 86_400_000;

  const summary = async () =>
    (await lib.get(`${API}/dashboard`).expect(200)).body.data;
  const inr = (d: { fines_charged: { currency: string; amount: string }[] }) =>
    Number(d.fines_charged.find((f) => f.currency === 'INR')?.amount ?? 0);

  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
    lib = await login(app, 'librarian@library.test');
    admin = await login(app, 'admin@library.test');
    member = await login(app, 'member@library.test');
  });
  afterAll(() => app.close());

  it('GET /dashboard: signed out 401, member 403, librarian and admin 200', async () => {
    await request(app.getHttpServer()).get(`${API}/dashboard`).expect(401);
    await member.get(`${API}/dashboard`).expect(403);
    await lib.get(`${API}/dashboard`).expect(200);
    const r = await admin.get(`${API}/dashboard`).expect(200);
    expect(r.body.data).toEqual({
      books: expect.any(Number),
      members: expect.any(Number),
      loans_out: expect.any(Number),
      overdue: expect.any(Number),
      fines_charged: expect.any(Array),
    });
  });

  it('counts a new book, member and overdue loan, then a fine after the return', async () => {
    const before = await summary();
    const book = await prisma.book.create({
      data: { title: `Dash-${stamp}`, authors: ['A'] },
    });
    const m = await prisma.member.create({
      data: { name: 'Dash Person', email: `dash-${stamp}@t.test` },
    });
    const loan = await prisma.loan.create({
      data: {
        bookId: book.id,
        memberId: m.id,
        dueAt: new Date(Date.now() - 3 * DAY),
      },
    });
    const during = await summary();
    expect(during.books).toBe(before.books + 1);
    expect(during.members).toBe(before.members + 1);
    expect(during.loans_out).toBe(before.loans_out + 1);
    expect(during.overdue).toBe(before.overdue + 1);

    await lib.post(`${API}/loans/${loan.id}/return`).expect(200);
    const after = await summary();
    expect(after.loans_out).toBe(before.loans_out);
    expect(after.overdue).toBe(before.overdue);
    expect(inr(after)).toBeGreaterThan(inr(before));
  });

  it('is read-only: there is no way to write to the dashboard', async () => {
    await admin.post(`${API}/dashboard`).send({}).expect(404);
    await admin.patch(`${API}/dashboard`).send({}).expect(404);
    await admin.delete(`${API}/dashboard`).expect(404);
  });
});
