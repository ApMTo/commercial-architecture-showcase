import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { AppModule } from '../backend/app.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GlobalExceptionFilter } from '../common/filters/global-exception.filter';
import { RbacGuard } from '../common/guards/rbac.guard';
import { TransformInterceptor } from '../common/interceptors/transform.interceptor';

export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleRef.createNestApplication();
  const reflector = app.get(Reflector);

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new GlobalExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalGuards(new JwtAuthGuard(reflector), new RbacGuard(reflector));

  await app.init();
  return app;
}
