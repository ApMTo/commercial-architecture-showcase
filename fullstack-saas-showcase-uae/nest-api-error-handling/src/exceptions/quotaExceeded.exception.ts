import { ExceptionKind, QuotaPayload } from '../domain/exception.types';
import { DomainException } from './domain.exception';

export class QuotaExceededException extends DomainException {
  constructor(
    detail: string,
    readonly quota: QuotaPayload,
  ) {
    super(ExceptionKind.QuotaExceeded, detail);
  }
}
