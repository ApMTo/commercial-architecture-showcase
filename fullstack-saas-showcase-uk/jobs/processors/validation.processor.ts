import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../../database/prisma.service';
import { JobHandlersService } from '../job-handlers.service';
import { JobEnqueuePayload, QUEUE_NAMES } from '../job-types';
import { runJob } from './job-runner';

@Processor(QUEUE_NAMES.VALIDATION)
export class ValidationProcessor extends WorkerHost {
  constructor(
    private readonly prisma: PrismaService,
    private readonly handlers: JobHandlersService,
  ) {
    super();
  }

  async process(job: Job<JobEnqueuePayload>): Promise<void> {
    await runJob(job, this.prisma, this.handlers, (h, data) =>
      h.handleValidation({ datasetId: data.datasetId!, organizationId: data.organizationId }),
    );
  }
}
