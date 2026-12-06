import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/app.setup';
import { FakeIsbnLookup } from '../src/integrations/openlibrary/fake-isbn-lookup';
import { IsbnLookup } from '../src/integrations/openlibrary/isbn-lookup';
export async function createApp(): Promise<INestApplication> {
  const mod = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(IsbnLookup)
    .useClass(FakeIsbnLookup)
    .compile();
  const app = mod.createNestApplication();
  await setupApp(app);
  await app.init();
  return app;
}
export async function login(app: INestApplication, email: string) {
  const agent = request.agent(app.getHttpServer());
  await agent
    .post('/api/v1/auth/login')
    .send({ email, password: process.env.SEED_PASSWORD })
    .expect(200);
  return agent;
}
export type Agent = Awaited<ReturnType<typeof login>>;
export const API = '/api/v1';
export const PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
]);
