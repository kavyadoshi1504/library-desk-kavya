import { INestApplication } from '@nestjs/common';
import { API, Agent, createApp, login } from './helpers';
describe('members routes', () => {
  let app: INestApplication;
  let lib: Agent;
  let member: Agent;
  let id: number;
  const email = `m-${Date.now()}@t.test`;
  beforeAll(async () => {
    app = await createApp();
    lib = await login(app, 'librarian@library.test');
    member = await login(app, 'member@library.test');
  });
  afterAll(() => app.close());
  it('every members route is 403 for a plain member', async () => {
    await member.get(`${API}/members`).expect(403);
    await member
      .post(`${API}/members`)
      .send({ name: 'A', email: 'a@b.c' })
      .expect(403);
  });
  it('POST /members creates, a duplicate email is 409', async () => {
    const r = await lib
      .post(`${API}/members`)
      .send({ name: 'E2E', email })
      .expect(201);
    id = r.body.data.id;
    await lib.post(`${API}/members`).send({ name: 'Again', email }).expect(409);
  });
  it('POST /members validates the email (400)', async () => {
    await lib
      .post(`${API}/members`)
      .send({ name: 'A', email: 'nope' })
      .expect(400);
  });
  it('GET /members paginates', async () => {
    const r = await lib.get(`${API}/members?page_size=1`).expect(200);
    expect(r.body.data.items.length).toBe(1);
  });
  it('GET /members/:id', async () => {
    await lib.get(`${API}/members/${id}`).expect(200);
    await lib.get(`${API}/members/99999999`).expect(404);
  });
  it('PATCH /members/:id', async () => {
    const r = await lib
      .patch(`${API}/members/${id}`)
      .send({ name: 'Renamed' })
      .expect(200);
    expect(r.body.data.name).toBe('Renamed');
  });
  it('DELETE /members/:id soft-deletes', async () => {
    await lib.delete(`${API}/members/${id}`).expect(200);
    await lib.get(`${API}/members/${id}`).expect(404);
  });
});
