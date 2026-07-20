export enum WebhookProcessingStatus {
  Pending = 'pending',
  Processing = 'processing',
  Processed = 'processed',
  Failed = 'failed',
  Ignored = 'ignored',
}

export interface WebhookEvent {
  id: string;
  externalEventId: string;
  eventType: string;
  payload: Record<string, unknown>;
  processingStatus: WebhookProcessingStatus;
  reprocessCount: number;
  failureReason?: string;
  createdAt: Date;
  processingStartedAt?: Date;
  processingEndedAt?: Date;
}

export enum QueueJobName {
  ProcessEvent = 'processEvent',
  ReconcileEvents = 'reconcileEvents',
}

export interface ProcessEventJobData {
  eventId: string;
}

export interface QueuedJob<T = unknown> {
  id: string;
  name: QueueJobName;
  data: T;
  attempts: number;
}

export const MAX_REPROCESS = 10;
export const PENDING_GRACE_MS = 2 * 60 * 1000;
export const PROCESSING_GRACE_MS = 10 * 60 * 1000;
export const FAILED_GRACE_MS = 5 * 60 * 1000;
export const RECONCILE_BATCH = 50;

export const PROCESS_EVENT_OPTS = {
  attempts: 5,
  backoffMs: 2000,
};
