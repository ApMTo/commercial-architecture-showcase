import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { RequirePermissions } from '../common/decorators/auth.decorators';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { CreateDatasetDto, DatasetQueryDto, UpdateDatasetDto } from './dto/dataset.dto';
import { DatasetsService } from './datasets.service';

@Controller('organizations/:organizationId/datasets')
export class DatasetsController {
  constructor(private readonly datasetsService: DatasetsService) {}

  @Get()
  @RequirePermissions('dataset:read')
  findAll(
    @Param('organizationId') organizationId: string,
    @Query() query: DatasetQueryDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.datasetsService.findAll(organizationId, query, user);
  }

  @Get(':id')
  @RequirePermissions('dataset:read')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.datasetsService.findOne(id, user);
  }

  @Post()
  @RequirePermissions('dataset:write')
  create(
    @Param('organizationId') organizationId: string,
    @Body() dto: CreateDatasetDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.datasetsService.create(organizationId, dto, user);
  }

  @Patch(':id')
  @RequirePermissions('dataset:write')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateDatasetDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.datasetsService.update(id, dto, user);
  }

  @Delete(':id')
  @RequirePermissions('dataset:delete')
  async remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    await this.datasetsService.remove(id, user);
    return { deleted: true };
  }

  @Post(':id/import')
  @RequirePermissions('dataset:import')
  triggerImport(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.datasetsService.triggerImport(id, user);
  }
}
