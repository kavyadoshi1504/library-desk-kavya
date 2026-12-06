import { INestApplication } from '@nestjs/common';
import { PrismaService } from '../src/prisma/prisma.service';
import { API, Agent, createApp, login } from './helpers';
describe('loans routes', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let lib: Agent;
  let member: Agent;
  const stamp = Date.now();
  const newBook = (copies = 1) =>
    prisma.book.create({
      data: { title: `L-${stamp}`, authors: ['A'], totalCopies: copies },
    });
  const newMember = (n: string) =>
    prisma.member.create({ data: { name: n, email: `${n}-${stamp}@t.test` } });
  const lend = (bookId: number, memberId: number) =>
    lib.post(`${API}/loans`).send({ book_id: bookId, member_id: memberId });
  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
    lib = await login(app, 'librarian@library.test');
    member = await login(app, 'member@library.test');
  });
  afterAll(() => app.close());
  it('POST /loans: member 403, unknown book 404, librarian 201', async () => {
    const m = await newMember('a');
    const b = await newBook();
    await member
      .post(`${API}/loans`)
      .send({ book_id: b.id, member_id: m.id })
      .expect(403);
    await lend(99999999, m.id).expect(404);
    const r = await lend(b.id, m.id).expect(201);
    expect(r.body.data.status).toBe('borrowed');
  });
  it('POST /loans refuses the last copy being lent twice (409)', async () => {
    const [m1, m2, b] = [
      await newMember('b'),
      await newMember('c'),
      await newBook(1),
    ];
    await lend(b.id, m1.id).expect(201);
    await lend(b.id, m2.id).expect(409);
  });
  it('POST /loans refuses a member over the limit (409)', async () => {
    const m = await newMember('d');
    for (let i = 0; i < 3; i++)
      await lend((await newBook()).id, m.id).expect(201);
    await lend((await newBook()).id, m.id).expect(409);
  });
  it('POST /loans/:id/return charges an exact fine for a late loan, then refuses a second return', async () => {
    const [m, b] = [await newMember('e'), await newBook()];
    const loan = await prisma.loan.create({
      data: {
        bookId: b.id,
        memberId: m.id,
        dueAt: new Date(Date.now() - 2.5 * 86_400_000),
      },
    });
    const r = await lib.post(`${API}/loans/${loan.id}/return`).expect(200);
    expect(r.body.data.status).toBe('returned');
    expect(Number(r.body.data.fine_amount)).toBe(1.5);
    expect(r.body.data.fine_currency).toBe('INR');
    await lib.post(`${API}/loans/${loan.id}/return`).expect(409);
    await member.post(`${API}/loans/${loan.id}/return`).expect(403);
  });
  it('POST /loans/:id/lose', async () => {
    const [m, b] = [await newMember('f'), await newBook()];
    const id = (await lend(b.id, m.id).expect(201)).body.data.id;
    const r = await lib.post(`${API}/loans/${id}/lose`).expect(200);
    expect(r.body.data.status).toBe('lost');
    await lib.post(`${API}/loans/99999999/lose`).expect(404);
  });
  it('GET /loans and /loans/:id: a member sees only their own, staff see all', async () => {
    const demo = await prisma.member.findFirstOrThrow({
      where: { email: 'member@library.test' },
    });
    const other = await newMember('g');
    const [b1, b2] = [await newBook(), await newBook()];
    const mine = await prisma.loan.create({
      data: { bookId: b1.id, memberId: demo.id, dueAt: new Date() },
    });
    const theirs = await prisma.loan.create({
      data: { bookId: b2.id, memberId: other.id, dueAt: new Date() },
    });
    const ids = (
      await member.get(`${API}/loans?page_size=100`).expect(200)
    ).body.data.items.map((l: { id: number }) => l.id);
    expect(ids).toContain(mine.id);
    expect(ids).not.toContain(theirs.id);
    await member.get(`${API}/loans/${mine.id}`).expect(200);
    await member.get(`${API}/loans/${theirs.id}`).expect(404);
    const staff = (
      await lib.get(`${API}/loans?page_size=100&sort=due_at`).expect(200)
    ).body.data;
    expect(staff.total).toBeGreaterThanOrEqual(2);
    await lib.get(`${API}/loans/${theirs.id}`).expect(200);
    await lib.get(`${API}/loans?sort=password`).expect(422);
  });
});
