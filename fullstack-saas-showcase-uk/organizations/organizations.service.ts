import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRole } from '../common/enums';
import { PrismaService } from '../database/prisma.service';
import type { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { CreateOrganizationDto, UpdateOrganizationDto } from './dto/organization.dto';

@Injectable()
export class OrganizationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(user: AuthenticatedUser) {
    if (user.role === UserRole.SUPER_ADMIN) {
      return this.prisma.organization.findMany({
        orderBy: { name: 'asc' },
        include: { _count: { select: { users: true, datasets: true } } },
      });
    }

    if (!user.organizationId) {
      return [];
    }

    const org = await this.prisma.organization.findUnique({
      where: { id: user.organizationId },
      include: { _count: { select: { users: true, datasets: true } } },
    });

    return org ? [org] : [];
  }

  async findOne(id: string, user: AuthenticatedUser) {
    this.assertTenantAccess(id, user);

    const org = await this.prisma.organization.findUnique({
      where: { id },
      include: {
        users: { select: { id: true, email: true, role: true, firstName: true, lastName: true } },
        _count: { select: { datasets: true } },
      },
    });

    if (!org) {
      throw new NotFoundException(`Organization ${id} not found`);
    }

    return org;
  }

  async create(dto: CreateOrganizationDto, user: AuthenticatedUser) {
    if (user.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('Only super admins can create organizations');
    }

    return this.prisma.organization.create({
      data: { name: dto.name, slug: dto.slug },
    });
  }

  async update(id: string, dto: UpdateOrganizationDto, user: AuthenticatedUser) {
    this.assertTenantAccess(id, user);

    if (user.role === UserRole.VIEWER || user.role === UserRole.DATA_MANAGER) {
      throw new ForbiddenException('Insufficient permissions to update organization');
    }

    return this.prisma.organization.update({
      where: { id },
      data: dto,
    });
  }

  assertTenantAccess(organizationId: string, user: AuthenticatedUser): void {
    if (user.role === UserRole.SUPER_ADMIN) return;

    if (user.organizationId !== organizationId) {
      throw new ForbiddenException('Cross-tenant access denied');
    }
  }
}
