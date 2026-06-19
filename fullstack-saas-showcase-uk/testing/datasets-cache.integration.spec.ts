import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../database/prisma.service';
import { createTestApp } from './create-app';

describe('dataset cache (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let orgId: string;
  let token: string;
  const slug = `cache-test-${Date.now()}`;

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);

    const org = await prisma.organization.findUnique({ where: { slug: 'acme-analytics' } });
    if (!org) throw new Error('seed data missing');
    orgId = org.id;

    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'data@acme.uk', password: 'Password123!' });

    token = login.body.data.tokens.accessToken;
  });

  afterAll(async () => {
    await prisma.dataset.deleteMany({ where: { slug } });
    await app.close();
  });

  it('invalidates list cache after create', async () => {
    const before = await request(app.getHttpServer())
      .get(`/api/v1/organizations/${orgId}/datasets`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    const countBefore = before.body.data.total;

    await request(app.getHttpServer())
      .post(`/api/v1/organizations/${orgId}/datasets`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Cache Invalidation Test',
        slug,
        description: 'integration test dataset',
      })
      .expect(201);

    const after = await request(app.getHttpServer())
      .get(`/api/v1/organizations/${orgId}/datasets`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(after.body.data.total).toBe(countBefore + 1);
    expect(after.body.data.items.some((d: { slug: string }) => d.slug === slug)).toBe(true);
  });
});
