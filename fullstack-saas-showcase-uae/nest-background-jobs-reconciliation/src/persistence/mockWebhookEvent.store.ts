import {
  WebhookEvent,
  WebhookProcessingStatus,
} from '../domain/webhookEvent.types';

export interface WebhookEventStore {
  findById(id: string): Promise<WebhookEvent | null>;
  save(event: WebhookEvent): Promise<void>;
  findStuckEvents(criteria: {
    now: Date;
    pendingCutoff: Date;
    processingCutoff: Date;
    failedCutoff: Date;
    maxReprocess: number;
    batchSize: number;
  }): Promise<WebhookEvent[]>;
}

export class MockWebhookEventStore implements WebhookEventStore {
  private events = new Map<string, WebhookEvent>();

  seed(event: WebhookEvent): void {
    this.events.set(event.id, { ...event });
  }

  async findById(id: string): Promise<WebhookEvent | null> {
    return this.events.get(id) ?? null;
  }

  async save(event: WebhookEvent): Promise<void> {
    this.events.set(event.id, { ...event });
  }

  async findStuckEvents(criteria: {
    now: Date;
    pendingCutoff: Date;
    processingCutoff: Date;
    failedCutoff: Date;
    maxReprocess: number;
    batchSize: number;
  }): Promise<WebhookEvent[]> {
    const stuck: WebhookEvent[] = [];

    for (const event of this.events.values()) {
      if (event.reprocessCount >= criteria.maxReprocess) continue;
      if (event.processingStatus === WebhookProcessingStatus.Processed) continue;
      if (event.processingStatus === WebhookProcessingStatus.Ignored) continue;

      const isStuckPending =
        event.processingStatus === WebhookProcessingStatus.Pending &&
        event.createdAt < criteria.pendingCutoff;

      const isStuckProcessing =
        event.processingStatus === WebhookProcessingStatus.Processing &&
        event.processingStartedAt &&
        event.processingStartedAt < criteria.processingCutoff;

      const isStuckFailed =
        event.processingStatus === WebhookProcessingStatus.Failed &&
        event.processingEndedAt &&
        event.processingEndedAt < criteria.failedCutoff;

      if (isStuckPending || isStuckProcessing || isStuckFailed) {
        stuck.push(event);
      }
    }

    return stuck.slice(0, criteria.batchSize);
  }
}
