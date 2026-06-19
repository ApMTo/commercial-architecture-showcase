import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../../database/prisma.service';
import { JobHandlersService } from '../job-handlers.service';
import { JobEnqueuePayload, QUEUE_NAMES } from '../job-types';
import { runJob } from './job-runner';

@Processor(QUEUE_NAMES.IMPORTS)
export class ImportsProcessor extends WorkerHost {
  constructor(
    private readonly prisma: PrismaService,
    private readonly handlers: JobHandlersService,
  ) {
    super();
  }

  async process(job: Job<JobEnqueuePayload>): Promise<void> {
    await runJob(job, this.prisma, this.handlers, (h, data) =>
      h.handleImport({
        datasetId: data.datasetId!,
        organizationId: data.organizationId,
        userId: data.userId!,
        sourceUri: data.sourceUri ?? '',
      }),
    );
  }
}
