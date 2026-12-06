import { PrismaClient } from '@prisma/client';
describe('loan_events is append-only (DB trigger)', () => {
  const prisma = new PrismaClient();
  let eventId: number;
  beforeAll(async () => {
    const book = await prisma.book.create({
      data: { title: 'Trigger test', authors: ['A'] },
    });
    const member = await prisma.member.create({
      data: { name: 'T', email: `trg-${Date.now()}@t.test` },
    });
    const loan = await prisma.loan.create({
      data: { bookId: book.id, memberId: member.id, dueAt: new Date() },
    });
    const ev = await prisma.loanEvent.create({
      data: { loanId: loan.id, toStatus: 'borrowed' },
    });
    eventId = ev.id;
  });
  afterAll(() => prisma.$disconnect());
  it('refuses UPDATE', async () => {
    await expect(
      prisma.$executeRaw`UPDATE loan_events SET to_status = 'lost' WHERE id = ${eventId}`,
    ).rejects.toThrow(/append-only/);
  });
  it('refuses DELETE', async () => {
    await expect(
      prisma.$executeRaw`DELETE FROM loan_events WHERE id = ${eventId}`,
    ).rejects.toThrow(/append-only/);
  });
  it('refuses TRUNCATE', async () => {
    await expect(
      prisma.$executeRaw`TRUNCATE TABLE loan_events`,
    ).rejects.toThrow(/append-only/);
  });
});
