import {
  ErrorResponseBody,
  ExceptionHost,
  ExceptionKind,
} from '../domain/exception.types';
import { DomainException } from '../exceptions/domain.exception';
import { QuotaExceededException } from '../exceptions/quotaExceeded.exception';

const STATUS_MAP: Record<ExceptionKind, number> = {
  [ExceptionKind.EntityNotFound]: 404,
  [ExceptionKind.InvalidParameters]: 400,
  [ExceptionKind.Unauthorized]: 401,
  [ExceptionKind.AccessDenied]: 403,
  [ExceptionKind.QuotaExceeded]: 429,
  [ExceptionKind.ServiceUnavailable]: 503,
};

/** Global NestJS-style filter — translates domain exceptions to HTTP responses. */
export class DomainExceptionFilter {
  catch(exception: DomainException, host: ExceptionHost): void {
    const response = host.getResponse();
    const request = host.getRequest();
    const kind = exception.getKind();
    const status = STATUS_MAP[kind] ?? 400;

    const body: ErrorResponseBody = {
      statusCode: status,
      message: exception.message,
      timestamp: new Date().toISOString(),
      path: request.url,
      exceptionKind: kind,
    };

    if (exception instanceof QuotaExceededException) {
      body.quota = exception.quota;
    }

    response.status(status).json(body);
  }
}
