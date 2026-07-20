import {
  ProcessEventJobData,
  QueuedJob,
  QueueJobName,
} from '../domain/webhookEvent.types';

export interface JobQueue {
  add<T>(name: QueueJobName, data: T, opts?: { attempts?: number }): Promise<void>;
  getEnqueuedJobs(): QueuedJob[];
}

/** In-memory BullMQ stand-in for showcase and unit tests. */
export class MockJobQueue implements JobQueue {
  private jobs: QueuedJob[] = [];

  async add<T>(name: QueueJobName, data: T): Promise<void> {
    this.jobs.push({
      id: `job-${this.jobs.length + 1}`,
      name,
      data,
      attempts: 0,
    });
  }

  getEnqueuedJobs(): QueuedJob[] {
    return [...this.jobs];
  }

  clear(): void {
    this.jobs = [];
  }
}

export type JobHandler = (job: QueuedJob) => Promise<void>;

/** Routes jobs to handlers by name — mirrors NestJS WorkerHost pattern. */
export class JobProcessor {
  private handlers = new Map<QueueJobName, JobHandler>();

  register(name: QueueJobName, handler: JobHandler): void {
    this.handlers.set(name, handler);
  }

  async process(job: QueuedJob): Promise<void> {
    const handler = this.handlers.get(job.name);
    if (!handler) {
      throw new Error(`No handler registered for job: ${job.name}`);
    }
    await handler(job);
  }
}

export type ProcessEventHandler = (
  data: ProcessEventJobData,
) => Promise<void>;

export type ReconcileHandler = () => Promise<void>;
