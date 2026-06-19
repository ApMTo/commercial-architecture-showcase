import { createHash } from 'node:crypto';
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatasetStatus, UserRole } from '../common/enums';
import { Prisma } from '@prisma/client';
import { CacheService } from '../cache/cache.service';
import { PrismaService } from '../database/prisma.service';
import { OrganizationsService } from '../organizations/organizations.service';
import type { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { JobsProducerService } from '../jobs/jobs-producer.service';
import {
  CreateDatasetDto,
  DatasetQueryDto,
  UpdateDatasetDto,
} from './dto/dataset.dto';

export interface PaginatedDatasets<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class DatasetsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
    private readonly organizations: OrganizationsService,
    private readonly jobsProducer: JobsProducerService,
  ) {}

  async findAll(
    organizationId: string,
    query: DatasetQueryDto,
    user: AuthenticatedUser,
  ): Promise<PaginatedDatasets<unknown>> {
    this.organizations.assertTenantAccess(organizationId, user);

    const queryHash = this.hashQuery(query);
    const cacheKey = this.cache.buildDatasetListKey(organizationId, queryHash);

    const cached = await this.cache.get<PaginatedDatasets<unknown>>(cacheKey);
    if (cached) return cached;

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where = this.buildWhereClause(organizationId, query);
    const orderBy = this.buildOrderBy(query);

    const [items, total] = await this.prisma.$transaction([
      this.prisma.dataset.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          recordCount: true,
          status: true,
          tags: true,
          createdAt: true,
          updatedAt: true,
          owner: { select: { id: true, email: true, firstName: true, lastName: true } },
        },
      }),
      this.prisma.dataset.count({ where }),
    ]);

    const result: PaginatedDatasets<unknown> = {
      items: items.map((item) => ({
        ...item,
        tags: JSON.parse(item.tags) as string[],
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    await this.cache.set(cacheKey, result);
    return result;
  }

  async findOne(id: string, user: AuthenticatedUser) {
    const dataset = await this.prisma.dataset.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, email: true, firstName: true, lastName: true } },
        organization: { select: { id: true, name: true, slug: true } },
      },
    });

    if (!dataset) {
      throw new NotFoundException(`Dataset ${id} not found`);
    }

    this.organizations.assertTenantAccess(dataset.organizationId, user);

    const cacheKey = this.cache.buildDatasetDetailKey(dataset.organizationId, id);
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const result = { ...dataset, tags: JSON.parse(dataset.tags) };
    await this.cache.set(cacheKey, result);
    return result;
  }

  async create(organizationId: string, dto: CreateDatasetDto, user: AuthenticatedUser) {
    this.organizations.assertTenantAccess(organizationId, user);
    this.assertWritePermission(user);

    const dataset = await this.prisma.dataset.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        schema: dto.schema ?? '{}',
        organizationId,
        ownerId: user.id,
        status: DatasetStatus.DRAFT,
      },
    });

    await this.invalidateOrgCache(organizationId);
    await this.jobsProducer.enqueueDatasetIndexing(dataset.id, organizationId);

    return dataset;
  }

  async update(id: string, dto: UpdateDatasetDto, user: AuthenticatedUser) {
    const existing = await this.findOne(id, user);
    this.assertWritePermission(user);
    this.assertOwnership(existing as { ownerId: string }, user);

    const updated = await this.prisma.dataset.update({
      where: { id },
      data: dto,
    });

    await this.invalidateOrgCache(updated.organizationId);
    await this.cache.del(this.cache.buildDatasetDetailKey(updated.organizationId, id));

    if (dto.status === DatasetStatus.ACTIVE) {
      await this.jobsProducer.enqueueDataValidation(id, updated.organizationId);
    }

    return updated;
  }

  async remove(id: string, user: AuthenticatedUser): Promise<void> {
    const existing = await this.findOne(id, user);

    if (user.role !== UserRole.ORG_ADMIN && user.role !== UserRole.SUPER_ADMIN) {
      this.assertOwnership(existing as { ownerId: string }, user);
    }

    const orgId = (existing as { organizationId: string }).organizationId;
    await this.prisma.dataset.delete({ where: { id } });
    await this.invalidateOrgCache(orgId);
    await this.cache.del(this.cache.buildDatasetDetailKey(orgId, id));
  }

  async triggerImport(id: string, user: AuthenticatedUser) {
    const dataset = await this.findOne(id, user);
    this.assertWritePermission(user);

    const job = await this.jobsProducer.enqueueAsyncImport(
      id,
      (dataset as { organizationId: string }).organizationId,
      user.id,
    );

    return { jobId: job.id, status: 'queued' };
  }

  private buildWhereClause(
    organizationId: string,
    query: DatasetQueryDto,
  ): Prisma.DatasetWhereInput {
    const where: Prisma.DatasetWhereInput = { organizationId };

    if (query.status) {
      where.status = query.status;
    }

    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { description: { contains: query.search } },
        { slug: { contains: query.search } },
      ];
    }

    if (query.tag) {
      where.tags = { contains: query.tag };
    }

    return where;
  }

  private buildOrderBy(query: DatasetQueryDto): Prisma.DatasetOrderByWithRelationInput {
    const field = query.sortBy ?? 'createdAt';
    const order = query.sortOrder ?? 'desc';
    return { [field]: order };
  }

  private hashQuery(query: DatasetQueryDto): string {
    return createHash('sha256').update(JSON.stringify(query)).digest('hex').slice(0, 16);
  }

  private async invalidateOrgCache(organizationId: string): Promise<void> {
    await this.cache.del(`datasets:list:${organizationId}:*`);
  }

  private assertWritePermission(user: AuthenticatedUser): void {
    if (user.role === UserRole.VIEWER) {
      throw new ForbiddenException('Viewers cannot modify datasets');
    }
  }

  private assertOwnership(
    dataset: { ownerId: string },
    user: AuthenticatedUser,
  ): void {
    if (
      user.role !== UserRole.ORG_ADMIN &&
      user.role !== UserRole.SUPER_ADMIN &&
      dataset.ownerId !== user.id
    ) {
      throw new ForbiddenException('You do not own this dataset');
    }
  }
}
