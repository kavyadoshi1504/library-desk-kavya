import { INestApplication } from '@nestjs/common';
import { API, Agent, createApp, login } from './helpers';
describe('settings and export routes', () => {
  let app: INestApplication;
  let admin: Agent;
  let lib: Agent;
  let member: Agent;
  beforeAll(async () => {
    app = await createApp();
    admin = await login(app, 'admin@library.test');
    lib = await login(app, 'librarian@library.test');
    member = await login(app, 'member@library.test');
  });
  afterAll(() => app.close());
  it('GET /settings: admin 200, librarian 403', async () => {
    const r = await admin.get(`${API}/settings`).expect(200);
    expect(r.body.data.length).toBeGreaterThan(0);
    await lib.get(`${API}/settings`).expect(403);
  });
  it('PUT /settings/:key adds a new version; unknown key 404; librarian 403', async () => {
    await admin
      .put(`${API}/settings/fine_currency`)
      .send({ value: 'INR' })
      .expect(200);
    await admin
      .put(`${API}/settings/no_such_key`)
      .send({ value: '1' })
      .expect(404);
    await lib
      .put(`${API}/settings/fine_currency`)
      .send({ value: 'USD' })
      .expect(403);
    await admin.put(`${API}/settings/fine_currency`).send({}).expect(400);
  });
  it('GET /export/loans.xlsx: librarian gets a spreadsheet, member 403', async () => {
    await lib
      .get(`${API}/export/loans.xlsx`)
      .expect(200)
      .expect('content-type', /spreadsheetml/);
    await member.get(`${API}/export/loans.xlsx`).expect(403);
  });
  it('GET /export/loans.xlsx?memberId=: filters to one member; unknown member 404; bad id 400; member 403', async () => {
    const m = await lib
      .post(`${API}/members`)
      .send({
        name: 'Export Person',
        email: `export-${Date.now()}@library.test`,
      })
      .expect(201);
    await lib
      .get(`${API}/export/loans.xlsx?member_id=${m.body.data.id}`)
      .expect(200)
      .expect('content-type', /spreadsheetml/)
      .expect('content-disposition', /loans-member-/);
    await lib.get(`${API}/export/loans.xlsx?member_id=99999999`).expect(404);
    await lib.get(`${API}/export/loans.xlsx?member_id=abc`).expect(400);
    await member.get(`${API}/export/loans.xlsx?member_id=1`).expect(403);
  });
});
