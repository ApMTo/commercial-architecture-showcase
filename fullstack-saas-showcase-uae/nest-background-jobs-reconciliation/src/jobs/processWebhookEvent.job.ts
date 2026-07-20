import {
  FAILED_GRACE_MS,
  MAX_REPROCESS,
  PENDING_GRACE_MS,
  PROCESSING_GRACE_MS,
  ProcessEventJobData,
  PROCESS_EVENT_OPTS,
  QueueJobName,
  RECONCILE_BATCH,
  WebhookProcessingStatus,
} from '../domain/webhookEvent.types';
import { JobQueue } from '../queue/mockJobQueue';
import { WebhookEventStore } from '../persistence/mockWebhookEvent.store';

export interface WebhookEventRouter {
  route(eventType: string, payload: Record<string, unknown>): Promise<boolean>;
}

export class ProcessWebhookEventJob {
  constructor(
    private readonly store: WebhookEventStore,
    private readonly router: WebhookEventRouter,
    private readonly queue: JobQueue,
  ) {}

  async process(data: ProcessEventJobData): Promise<void> {
    const event = await this.store.findById(data.eventId);
    if (!event) return;

    if (event.processingStatus === WebhookProcessingStatus.Processed) {
      return;
    }

    event.processingStatus = WebhookProcessingStatus.Processing;
    event.processingStartedAt = new Date();

    try {
      const handled = await this.router.route(event.eventType, event.payload);
      event.processingStatus = handled
        ? WebhookProcessingStatus.Processed
        : WebhookProcessingStatus.Ignored;
    } catch (error) {
      event.processingStatus = WebhookProcessingStatus.Failed;
      event.failureReason = error instanceof Error ? error.message : String(error);
      throw error;
    } finally {
      event.processingEndedAt = new Date();
      await this.store.save(event);
    }
  }

  async reconcile(): Promise<number> {
    const now = Date.now();
    const stuck = await this.store.findStuckEvents({
      now: new Date(now),
      pendingCutoff: new Date(now - PENDING_GRACE_MS),
      processingCutoff: new Date(now - PROCESSING_GRACE_MS),
      failedCutoff: new Date(now - FAILED_GRACE_MS),
      maxReprocess: MAX_REPROCESS,
      batchSize: RECONCILE_BATCH,
    });

    for (const event of stuck) {
      event.reprocessCount += 1;
      event.processingStatus = WebhookProcessingStatus.Pending;
      await this.store.save(event);

      await this.queue.add(
        QueueJobName.ProcessEvent,
        { eventId: event.id },
        PROCESS_EVENT_OPTS,
      );
    }

    return stuck.length;
  }
}
