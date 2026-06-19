import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from './create-app';

describe('auth flow (integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('login then refresh issues a new access token', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'admin@acme.uk', password: 'Password123!' })
      .expect(200);

    const { tokens } = loginRes.body.data;
    expect(tokens.accessToken).toBeTruthy();
    expect(tokens.refreshToken).toBeTruthy();

    const refreshRes = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: tokens.refreshToken })
      .expect(200);

    const newTokens = refreshRes.body.data;
    expect(newTokens.accessToken).toBeTruthy();
    expect(newTokens.accessToken).not.toBe(tokens.accessToken);

    await request(app.getHttpServer())
      .get('/api/v1/organizations')
      .set('Authorization', `Bearer ${newTokens.accessToken}`)
      .expect(200);
  });
});
