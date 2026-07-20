import { ExceptionKind } from '../domain/exception.types';

export class DomainException extends Error {
  constructor(
    private readonly kind: ExceptionKind,
    private readonly detail: string,
  ) {
    super();
    this.message = buildMessage(kind, detail);
  }

  getKind(): ExceptionKind {
    return this.kind;
  }

  getDetail(): string {
    return this.detail;
  }
}

function buildMessage(kind: ExceptionKind, detail: string): string {
  switch (kind) {
    case ExceptionKind.EntityNotFound:
      return `Resource not found: ${detail}`;
    case ExceptionKind.InvalidParameters:
      return `Invalid parameters: ${detail}`;
    default:
      return detail;
  }
}
