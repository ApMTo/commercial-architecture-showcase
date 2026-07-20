import { describe, expect, it, beforeEach, vi } from 'vitest';

import {
  WebhookEvent,
  WebhookProcessingStatus,
  FAILED_GRACE_MS,
} from '../domain/webhookEvent.types';
import { ProcessWebhookEventJob } from '../jobs/processWebhookEvent.job';
import { MockJobQueue } from '../queue/mockJobQueue';
import { MockWebhookEventStore } from '../persistence/mockWebhookEvent.store';

describe('ProcessWebhookEventJob', () => {
  let store: MockWebhookEventStore;
  let queue: MockJobQueue;
  let job: ProcessWebhookEventJob;

  beforeEach(() => {
    store = new MockWebhookEventStore();
    queue = new MockJobQueue();
    job = new ProcessWebhookEventJob(store, {
      route: vi.fn().mockResolvedValue(true),
    }, queue);
  });

  it('processes pending events idempotently', async () => {
    store.seed({
      id: 'evt-1',
      externalEventId: 'ext-1',
      eventType: 'payment.completed',
      payload: { amount: 100 },
      processingStatus: WebhookProcessingStatus.Pending,
      reprocessCount: 0,
      createdAt: new Date(),
    });

    await job.process({ eventId: 'evt-1' });
    await job.process({ eventId: 'evt-1' });

    const saved = await store.findById('evt-1');
    expect(saved?.processingStatus).toBe(WebhookProcessingStatus.Processed);
  });

  it('marks failed events and re-enqueues via reconciliation', async () => {
    const oldDate = new Date(Date.now() - FAILED_GRACE_MS - 1000);

    store.seed({
      id: 'evt-2',
      externalEventId: 'ext-2',
      eventType: 'payment.failed',
      payload: {},
      processingStatus: WebhookProcessingStatus.Failed,
      reprocessCount: 0,
      createdAt: oldDate,
      processingEndedAt: oldDate,
      failureReason: 'timeout',
    });

    const count = await job.reconcile();
    expect(count).toBe(1);
    expect(queue.getEnqueuedJobs()).toHaveLength(1);

    const requeued = await store.findById('evt-2');
    expect(requeued?.processingStatus).toBe(WebhookProcessingStatus.Pending);
    expect(requeued?.reprocessCount).toBe(1);
  });
});
