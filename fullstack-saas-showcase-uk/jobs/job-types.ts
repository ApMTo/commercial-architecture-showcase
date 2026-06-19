export const QUEUE_NAMES = {
  INDEXING: 'dataset-indexing',
  REPORTS: 'report-generation',
  VALIDATION: 'data-validation',
  IMPORTS: 'async-imports',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];

export interface DatasetIndexingPayload {
  datasetId: string;
  organizationId: string;
}

export interface ReportGenerationPayload {
  datasetId: string;
  organizationId: string;
  format: 'pdf' | 'csv';
}

export interface DataValidationPayload {
  datasetId: string;
  organizationId: string;
}

export interface AsyncImportPayload {
  datasetId: string;
  organizationId: string;
  userId: string;
  sourceUri: string;
}

export interface JobEnqueuePayload {
  jobRecordId: string;
  datasetId?: string;
  organizationId: string;
  userId?: string;
  format?: 'pdf' | 'csv';
  sourceUri?: string;
}

export const JOB_RETRY_CONFIG = {
  attempts: 3,
  backoff: { type: 'exponential' as const, delay: 2000 },
  removeOnComplete: 100,
  removeOnFail: 500,
};
