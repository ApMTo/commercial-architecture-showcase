export enum ExceptionKind {
  EntityNotFound = 'entityNotFound',
  InvalidParameters = 'invalidParameters',
  Unauthorized = 'unauthorized',
  AccessDenied = 'accessDenied',
  QuotaExceeded = 'quotaExceeded',
  ServiceUnavailable = 'serviceUnavailable',
}

export interface ErrorResponseBody {
  statusCode: number;
  message: string;
  timestamp: string;
  path: string;
  exceptionKind: ExceptionKind;
  quota?: QuotaPayload;
}

export interface QuotaPayload {
  limit: number;
  used: number;
  resetsAt: string;
}

export interface HttpResponseAdapter {
  status(code: number): HttpResponseAdapter;
  json(body: unknown): void;
}

export interface HttpRequestAdapter {
  url: string;
}

export interface ExceptionHost {
  getResponse(): HttpResponseAdapter;
  getRequest(): HttpRequestAdapter;
}
