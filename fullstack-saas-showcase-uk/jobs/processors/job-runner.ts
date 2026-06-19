import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { JobStatus } from '../../common/enums';
import { PrismaService } from '../../database/prisma.service';
import { JobHandlersService } from '../job-handlers.service';
import { JOB_RETRY_CONFIG, JobEnqueuePayload } from '../job-types';

const logger = new Logger('JobRunner');

export async function runJob(
  job: Job<JobEnqueuePayload>,
  prisma: PrismaService,
  handlers: JobHandlersService,
  handler: (handlers: JobHandlersService, data: JobEnqueuePayload) => Promise<void>,
): Promise<void> {
  const { jobRecordId } = job.data;
  const attempt = job.attemptsMade + 1;

  await prisma.backgroundJob.update({
    where: { id: jobRecordId },
    data: { status: JobStatus.PROCESSING, attempts: attempt },
  });

  try {
    await handler(handlers, job.data);
    await prisma.backgroundJob.update({
      where: { id: jobRecordId },
      data: {
        status: JobStatus.COMPLETED,
        completedAt: new Date(),
        result: JSON.stringify({ ok: true }),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    logger.error(`job ${jobRecordId} failed on attempt ${attempt}: ${message}`);

    if (attempt >= (job.opts.attempts ?? JOB_RETRY_CONFIG.attempts)) {
      await prisma.backgroundJob.update({
        where: { id: jobRecordId },
        data: { status: JobStatus.FAILED, error: message },
      });
    }

    throw err;
  }
}
