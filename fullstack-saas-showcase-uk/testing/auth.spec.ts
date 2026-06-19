import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { AuthService } from '../auth/auth.service';
import { PrismaService } from '../database/prisma.service';
import { UserRole } from '../common/enums';

describe('AuthService', () => {
  let authService: AuthService;
  let prisma: {
    user: { findUnique: jest.Mock };
    refreshToken: { create: jest.Mock; findUnique: jest.Mock; update: jest.Mock };
  };

  const mockUser = {
    id: 'user-1',
    email: 'test@acme.uk',
    passwordHash: '',
    role: UserRole.ORG_ADMIN,
    organizationId: 'org-1',
    isActive: true,
  };

  beforeAll(async () => {
    mockUser.passwordHash = await bcrypt.hash('Password123!', 4);
  });

  beforeEach(async () => {
    prisma = {
      user: { findUnique: jest.fn() },
      refreshToken: {
        create: jest.fn().mockResolvedValue({ id: 'rt-1' }),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: JwtService,
          useValue: { signAsync: jest.fn().mockResolvedValue('access-token') },
        },
        {
          provide: ConfigService,
          useValue: {
            get: (key: string, defaultValue?: string) => {
              const map: Record<string, string> = {
                JWT_ACCESS_SECRET: 'test-secret',
                JWT_ACCESS_EXPIRY: '15m',
              };
              return map[key] ?? defaultValue;
            },
          },
        },
      ],
    }).compile();

    authService = module.get(AuthService);
  });

  it('authenticates valid credentials', async () => {
    prisma.user.findUnique.mockResolvedValue(mockUser);

    const result = await authService.login({
      email: 'test@acme.uk',
      password: 'Password123!',
    });

    expect(result.user.email).toBe('test@acme.uk');
    expect(result.tokens.accessToken).toBe('access-token');
    expect(prisma.refreshToken.create).toHaveBeenCalled();
  });

  it('rejects invalid password', async () => {
    prisma.user.findUnique.mockResolvedValue(mockUser);

    await expect(
      authService.login({ email: 'test@acme.uk', password: 'wrong' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects inactive users', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...mockUser, isActive: false });

    await expect(
      authService.login({ email: 'test@acme.uk', password: 'Password123!' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
