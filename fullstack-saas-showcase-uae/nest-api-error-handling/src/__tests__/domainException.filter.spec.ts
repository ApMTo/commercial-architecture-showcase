import { describe, expect, it, vi } from 'vitest';

import { ExceptionKind } from '../domain/exception.types';
import { DomainException } from '../exceptions/domain.exception';
import { QuotaExceededException } from '../exceptions/quotaExceeded.exception';
import { DomainExceptionFilter } from '../filters/domainException.filter';

describe('DomainExceptionFilter', () => {
  const filter = new DomainExceptionFilter();

  const createHost = () => {
    const json = vi.fn();
    const status = vi.fn().mockReturnValue({ json });
    return {
      host: {
        getResponse: () => ({ status }),
        getRequest: () => ({ url: '/api/projects/42' }),
      },
      status,
      json,
    };
  };

  it('maps EntityNotFound to 404', () => {
    const { host, status, json } = createHost();
    filter.catch(
      new DomainException(ExceptionKind.EntityNotFound, 'project:42'),
      host,
    );

    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 404,
        exceptionKind: ExceptionKind.EntityNotFound,
        path: '/api/projects/42',
      }),
    );
  });

  it('includes quota payload for QuotaExceededException', () => {
    const { host, status, json } = createHost();
    const quota = { limit: 100, used: 100, resetsAt: '2026-08-01T00:00:00Z' };

    filter.catch(
      new QuotaExceededException('API rate limit reached', quota),
      host,
    );

    expect(status).toHaveBeenCalledWith(429);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ quota }),
    );
  });
});
