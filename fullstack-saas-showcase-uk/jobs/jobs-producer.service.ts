import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { JobStatus } from '../common/enums';
import { PrismaService } from '../database/prisma.service';
import { JOB_RETRY_CONFIG, QUEUE_NAMES, type JobEnqueuePayload } from './job-types';

@Injectable()
export class JobsProducerService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(QUEUE_NAMES.INDEXING) private readonly indexingQueue: Queue,
    @InjectQueue(QUEUE_NAMES.REPORTS) private readonly reportsQueue: Queue,
    @InjectQueue(QUEUE_NAMES.VALIDATION) private readonly validationQueue: Queue,
    @InjectQueue(QUEUE_NAMES.IMPORTS) private readonly importsQueue: Queue,
  ) {}

  async enqueueDatasetIndexing(datasetId: string, organizationId: string) {
    return this.push(QUEUE_NAMES.INDEXING, this.indexingQueue, {
      datasetId,
      organizationId,
    });
  }

  async enqueueReportGeneration(
    datasetId: string,
    organizationId: string,
    format: 'pdf' | 'csv' = 'pdf',
  ) {
    return this.push(QUEUE_NAMES.REPORTS, this.reportsQueue, {
      datasetId,
      organizationId,
      format,
    });
  }

  async enqueueDataValidation(datasetId: string, organizationId: string) {
    return this.push(QUEUE_NAMES.VALIDATION, this.validationQueue, {
      datasetId,
      organizationId,
    });
  }

  async enqueueAsyncImport(datasetId: string, organizationId: string, userId: string) {
    return this.push(QUEUE_NAMES.IMPORTS, this.importsQueue, {
      datasetId,
      organizationId,
      userId,
      sourceUri: `s3://imports/${organizationId}/${datasetId}.csv`,
    });
  }

  private async push(
    queueName: string,
    queue: Queue,
    data: Omit<JobEnqueuePayload, 'jobRecordId'>,
  ) {
    const record = await this.prisma.backgroundJob.create({
      data: {
        type: queueName,
        queue: queueName,
        payload: JSON.stringify(data),
        status: JobStatus.PENDING,
        datasetId: data.datasetId ?? null,
      },
    });

    const bullJob = await queue.add(
      queueName,
      { ...data, jobRecordId: record.id } satisfies JobEnqueuePayload,
      {
        attempts: JOB_RETRY_CONFIG.attempts,
        backoff: JOB_RETRY_CONFIG.backoff,
        removeOnComplete: JOB_RETRY_CONFIG.removeOnComplete,
        removeOnFail: JOB_RETRY_CONFIG.removeOnFail,
      },
    );

    return this.prisma.backgroundJob.update({
      where: { id: record.id },
      data: { bullJobId: String(bullJob.id) },
    });
  }
}
