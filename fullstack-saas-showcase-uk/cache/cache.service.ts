import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class CacheService {
  private readonly redis: Redis | null;
  private readonly memoryStore = new Map<string, { value: string; expiresAt: number }>();
  private readonly ttlSeconds: number;
  private readonly useRedis: boolean;

  constructor(private readonly config: ConfigService) {
    this.ttlSeconds = Number(config.get('CACHE_TTL_SECONDS', 300));
    this.useRedis = config.get('REDIS_ENABLED', 'false') === 'true';

    if (this.useRedis) {
      this.redis = new Redis({
        host: config.get('REDIS_HOST', '127.0.0.1'),
        port: Number(config.get('REDIS_PORT', 6379)),
        maxRetriesPerRequest: 3,
        lazyConnect: true,
      });
    } else {
      this.redis = null;
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (this.redis) {
      const raw = await this.redis.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    }

    const entry = this.memoryStore.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.memoryStore.delete(key);
      return null;
    }
    return JSON.parse(entry.value) as T;
  }

  async set(key: string, value: unknown, ttlSeconds = this.ttlSeconds): Promise<void> {
    const serialized = JSON.stringify(value);

    if (this.redis) {
      await this.redis.setex(key, ttlSeconds, serialized);
      return;
    }

    this.memoryStore.set(key, {
      value: serialized,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  async del(pattern: string): Promise<void> {
    if (this.redis) {
      const keys = await this.redis.keys(pattern);
      if (keys.length) await this.redis.del(...keys);
      return;
    }

    const prefix = pattern.replace('*', '');
    for (const key of this.memoryStore.keys()) {
      if (key.startsWith(prefix)) {
        this.memoryStore.delete(key);
      }
    }
  }

  buildDatasetListKey(orgId: string, queryHash: string): string {
    return `datasets:list:${orgId}:${queryHash}`;
  }

  buildDatasetDetailKey(orgId: string, datasetId: string): string {
    return `datasets:detail:${orgId}:${datasetId}`;
  }
}
