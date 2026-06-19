import { Injectable, Logger } from '@nestjs/common';
import { DatasetStatus } from '../common/enums';
import { PrismaService } from '../database/prisma.service';
import type {
  AsyncImportPayload,
  DataValidationPayload,
  DatasetIndexingPayload,
  ReportGenerationPayload,
} from './job-types';

@Injectable()
export class JobHandlersService {
  private readonly logger = new Logger(JobHandlersService.name);

  constructor(private readonly prisma: PrismaService) {}

  async handleIndexing(payload: DatasetIndexingPayload): Promise<void> {
    this.logger.log(`indexing ${payload.datasetId}`);
    await this.delay(300);

    await this.prisma.dataset.update({
      where: { id: payload.datasetId },
      data: { indexedAt: new Date() },
    });
  }

  async handleReport(payload: ReportGenerationPayload): Promise<void> {
    this.logger.log(`report ${payload.format} for ${payload.datasetId}`);
    await this.delay(400);
  }

  async handleValidation(payload: DataValidationPayload): Promise<void> {
    this.logger.log(`validating ${payload.datasetId}`);
    await this.delay(350);

    const dataset = await this.prisma.dataset.findUnique({
      where: { id: payload.datasetId },
    });

    if (!dataset) return;

    await this.prisma.dataset.update({
      where: { id: payload.datasetId },
      data: { status: DatasetStatus.ACTIVE },
    });
  }

  async handleImport(payload: AsyncImportPayload): Promise<void> {
    this.logger.log(`import ${payload.datasetId}`);
    await this.delay(500);

    await this.prisma.dataset.update({
      where: { id: payload.datasetId },
      data: {
        recordCount: { increment: 250 },
        status: DatasetStatus.ACTIVE,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'dataset.import.completed',
        entityType: 'Dataset',
        entityId: payload.datasetId,
        userId: payload.userId,
        organizationId: payload.organizationId,
        metadata: JSON.stringify({ sourceUri: payload.sourceUri }),
      },
    });
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
