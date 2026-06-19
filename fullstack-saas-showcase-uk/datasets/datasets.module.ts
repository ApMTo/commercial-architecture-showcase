import { Module } from '@nestjs/common';
import { OrganizationsModule } from '../organizations/organizations.module';
import { JobsModule } from '../jobs/jobs.module';
import { DatasetsController } from './datasets.controller';
import { DatasetsService } from './datasets.service';

@Module({
  imports: [OrganizationsModule, JobsModule],
  controllers: [DatasetsController],
  providers: [DatasetsService],
  exports: [DatasetsService],
})
export class DatasetsModule {}
