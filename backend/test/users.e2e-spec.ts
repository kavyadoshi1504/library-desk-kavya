import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { API, Agent, createApp, login } from './helpers';
describe('users routes', () => {
  let app: INestApplication;
  let admin: Agent;
  let lib: Agent;
  let id: number;
  const email = `s-${Date.now()}@t.test`;
  const password = 'a-long-password-1';
  beforeAll(async () => {
    app = await createApp();
    admin = await login(app, 'admin@library.test');
    lib = await login(app, 'librarian@library.test');
  });
  afterAll(() => app.close());

  it('a librarian is 403 on every users route', async () => {
    await lib.get(`${API}/users`).expect(403);
    await lib
      .post(`${API}/users`)
      .send({ email, password, role: 'admin' })
      .expect(403);
  });
  it('POST /users creates staff; duplicate 409; short password 400; role member 400', async () => {
    const r = await admin
      .post(`${API}/users`)
      .send({ email, password, role: 'librarian' })
      .expect(201);
    id = r.body.data.id;
    expect(r.body.data.password_hash).toBeUndefined();
    await admin
      .post(`${API}/users`)
      .send({ email, password, role: 'librarian' })
      .expect(409);
    await admin
      .post(`${API}/users`)
      .send({ email: 'x@t.test', password: 'short', role: 'librarian' })
      .expect(400);
    await admin
      .post(`${API}/users`)
      .send({ email: 'y@t.test', password, role: 'member' })
      .expect(400);
  });
  it('GET /users never leaks a hash', async () => {
    const r = await admin.get(`${API}/users`).expect(200);
    expect(JSON.stringify(r.body)).not.toContain('password');
  });
  it('revoking ends a live session and blocks sign-in', async () => {
    const agent = request.agent(app.getHttpServer());
    await agent.post(`${API}/auth/login`).send({ email, password }).expect(200);
    await agent.get(`${API}/auth/me`).expect(200);
    await admin.delete(`${API}/users/${id}`).expect(200);
    await agent.get(`${API}/auth/me`).expect(401);
    await request(app.getHttpServer())
      .post(`${API}/auth/login`)
      .send({ email, password })
      .expect(401);
  });
  it('an admin cannot revoke or demote themselves', async () => {
    const me = await admin.get(`${API}/auth/me`).expect(200);
    await admin.delete(`${API}/users/${me.body.data.id}`).expect(409);
    await admin
      .patch(`${API}/users/${me.body.data.id}`)
      .send({ role: 'librarian' })
      .expect(409);
  });
});
