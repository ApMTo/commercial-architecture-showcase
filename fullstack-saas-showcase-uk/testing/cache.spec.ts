import { CacheService } from '../cache/cache.service';
import { ConfigService } from '@nestjs/config';

describe('CacheService', () => {
  let cache: CacheService;

  beforeEach(() => {
    const config = {
      get: (key: string, defaultValue?: unknown) => {
        const map: Record<string, unknown> = {
          CACHE_TTL_SECONDS: 60,
          REDIS_ENABLED: 'false',
        };
        return map[key] ?? defaultValue;
      },
    } as ConfigService;

    cache = new CacheService(config);
  });

  it('stores and retrieves values from memory cache', async () => {
    await cache.set('test:key', { foo: 'bar' });
    const result = await cache.get<{ foo: string }>('test:key');
    expect(result).toEqual({ foo: 'bar' });
  });

  it('returns null for missing keys', async () => {
    const result = await cache.get('missing');
    expect(result).toBeNull();
  });

  it('builds deterministic dataset cache keys', () => {
    expect(cache.buildDatasetListKey('org-1', 'abc123')).toBe('datasets:list:org-1:abc123');
    expect(cache.buildDatasetDetailKey('org-1', 'ds-1')).toBe('datasets:detail:org-1:ds-1');
  });
});
