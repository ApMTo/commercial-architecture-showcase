import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../database/prisma.service';
import { createTestApp } from './create-app';

describe('tenant isolation (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let acmeOrgId: string;
  let northwindOrgId: string;
  let acmeToken: string;

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);

    const acme = await prisma.organization.findUnique({ where: { slug: 'acme-analytics' } });
    const northwind = await prisma.organization.findUnique({ where: { slug: 'northwind-data' } });

    if (!acme || !northwind) {
      throw new Error('seed data missing');
    }

    acmeOrgId = acme.id;
    northwindOrgId = northwind.id;

    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'admin@acme.uk', password: 'Password123!' });

    acmeToken = login.body.data.tokens.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('blocks acme admin from reading northwind datasets', async () => {
    await request(app.getHttpServer())
      .get(`/api/v1/organizations/${northwindOrgId}/datasets`)
      .set('Authorization', `Bearer ${acmeToken}`)
      .expect(403);
  });

  it('allows acme admin to read own org datasets', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/v1/organizations/${acmeOrgId}/datasets`)
      .set('Authorization', `Bearer ${acmeToken}`)
      .expect(200);

    expect(res.body.data.items.length).toBeGreaterThan(0);
  });
});
