import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/app.setup';
import { PrismaService } from '../src/prisma/prisma.service';
describe('IDOR on loans', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  beforeAll(async () => {
    const mod = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = mod.createNestApplication();
    await setupApp(app);
    await app.init();
    prisma = app.get(PrismaService);
  });
  afterAll(() => app.close());
  it("returns 404 or another member's loan", async () => {
    const other = await prisma.member.create({
      data: { name: 'Other', email: `o-${Date.now()}@t.test` },
    });
    const book = await prisma.book.create({
      data: { title: 'T', authors: ['A'] },
    });
    const loan = await prisma.loan.create({
      data: { bookId: book.id, memberId: other.id, dueAt: new Date() },
    });
    const agent = request.agent(app.getHttpServer());
    await agent
      .post('/api/v1/auth/login')
      .send({
        email: 'member@library.test',
        password: process.env.SEED_PASSWORD,
      })
      .expect(200);
    await agent.get(`/api/v1/loans/${loan.id}`).expect(404);
  });
});
