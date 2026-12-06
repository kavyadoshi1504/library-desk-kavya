import { INestApplication } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { API, createApp } from './helpers';
describe('auth routes', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const login = (email: string, password: string) =>
    request(app.getHttpServer())
      .post(`${API}/auth/login`)
      .send({ email, password });
  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
  });
  afterAll(() => app.close());
  it('POST /auth/login signs in and sets an HttpOnly cookie', async () => {
    const r = await login(
      'admin@library.test',
      process.env.SEED_PASSWORD as string,
    ).expect(200);
    expect(r.body).toMatchObject({
      success: true,
      data: { email: 'admin@library.test', role: 'admin' },
    });
    expect(String(r.headers['set-cookie'])).toMatch(/library\.sid=.*HttpOnly/);
  });
  it('POST /auth/login rejects a wrong password with 401', async () => {
    const r = await login('admin@library.test', 'wrong').expect(401);
    expect(r.body).toMatchObject({
      success: false,
      error: { code: 'UNAUTHORIZED' },
    });
  });
  it('GET /auth/me is 401 without a session, 200 with one, 401 after logout', async () => {
    await request(app.getHttpServer()).get(`${API}/auth/me`).expect(401);
    const agent = request.agent(app.getHttpServer());
    await agent
      .post(`${API}/auth/login`)
      .send({
        email: 'member@library.test',
        password: process.env.SEED_PASSWORD,
      })
      .expect(200);
    const me = await agent.get(`${API}/auth/me`).expect(200);
    expect(me.body.data.email).toBe('member@library.test');
    await agent.post(`${API}/auth/logout`).expect(200);
    await agent.get(`${API}/auth/me`).expect(401);
  });
  it('locks the account after 5 wrong passwords, even for the right one', async () => {
    const role = await prisma.role.findUniqueOrThrow({
      where: { name: 'member' },
    });
    const email = `lock-${Date.now()}@t.test`;
    const u = await prisma.user.create({
      data: {
        email,
        passwordHash: bcrypt.hashSync('Right-pass-1', 4),
        roleId: role.id,
      },
    });
    for (let i = 0; i < 5; i++) await login(email, 'wrong').expect(401);
    const r = await login(email, 'Right-pass-1').expect(401);
    expect(r.body.error.message).toMatch(/locked/i);
    await prisma.user.delete({ where: { id: u.id } });
  });
});
