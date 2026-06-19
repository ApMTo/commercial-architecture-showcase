import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../../database/prisma.service';
import { JobHandlersService } from '../job-handlers.service';
import { JobEnqueuePayload, QUEUE_NAMES } from '../job-types';
import { runJob } from './job-runner';

@Processor(QUEUE_NAMES.REPORTS)
export class ReportsProcessor extends WorkerHost {
  constructor(
    private readonly prisma: PrismaService,
    private readonly handlers: JobHandlersService,
  ) {
    super();
  }

  async process(job: Job<JobEnqueuePayload>): Promise<void> {
    await runJob(job, this.prisma, this.handlers, (h, data) =>
      h.handleReport({
        datasetId: data.datasetId!,
        organizationId: data.organizationId,
        format: data.format ?? 'pdf',
      }),
    );
  }
}
