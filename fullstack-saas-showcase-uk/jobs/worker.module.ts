import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DatabaseModule } from '../database/database.module';
import { ALL_QUEUES, buildBullConfig } from './bull.config';
import { JobHandlersService } from './job-handlers.service';
import { ImportsProcessor } from './processors/imports.processor';
import { IndexingProcessor } from './processors/indexing.processor';
import { ReportsProcessor } from './processors/reports.processor';
import { ValidationProcessor } from './processors/validation.processor';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    DatabaseModule,
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: buildBullConfig,
    }),
    BullModule.registerQueue(...ALL_QUEUES.map((name) => ({ name }))),
  ],
  providers: [
    JobHandlersService,
    IndexingProcessor,
    ReportsProcessor,
    ValidationProcessor,
    ImportsProcessor,
  ],
})
export class WorkerModule {}
