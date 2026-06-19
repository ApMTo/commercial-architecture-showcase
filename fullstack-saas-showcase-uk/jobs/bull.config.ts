import { ConfigService } from '@nestjs/config';
import { BullRootModuleOptions } from '@nestjs/bullmq';
import { QUEUE_NAMES } from './job-types';

export const ALL_QUEUES = [
  QUEUE_NAMES.INDEXING,
  QUEUE_NAMES.IMPORTS,
  QUEUE_NAMES.VALIDATION,
  QUEUE_NAMES.REPORTS,
] as const;

export function buildBullConfig(config: ConfigService): BullRootModuleOptions {
  return {
    connection: {
      host: config.get('REDIS_HOST', '127.0.0.1'),
      port: Number(config.get('REDIS_PORT', 6379)),
    },
  };
}
