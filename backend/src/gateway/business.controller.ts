import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { call, PATTERNS } from '../common/services.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';
import {
  CreateBusinessActivityDto,
  CreateClientDto,
  CreateProjectDto,
  UpdateBusinessActivityDto,
  UpdateClientDto,
  UpdateProjectDto,
} from '../business/dto/business.dto.js';
import type { BusinessActivityType } from '../business/business-activity.entity.js';
import type { ProjectStatus } from '../business/project.entity.js';
import { DateRangeQuery } from './query.dto.js';

@Controller('business')
@UseGuards(JwtAuthGuard)
export class BusinessHttpController {
  constructor(@Inject('BUSINESS') private readonly business: ClientProxy) {}

  @Post('clients')
  createClient(@User() user: { id: string }, @Body() dto: CreateClientDto) {
    return call(this.business, PATTERNS.business.createClient, {
      userId: user.id,
      dto,
    });
  }

  @Get('clients')
  findAllClients(@User() user: { id: string }) {
    return call(this.business, PATTERNS.business.findAllClients, {
      userId: user.id,
    });
  }

  @Patch('clients/:id')
  updateClient(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateClientDto,
  ) {
    return call(this.business, PATTERNS.business.updateClient, {
      id,
      userId: user.id,
      dto,
    });
  }

  @Delete('clients/:id')
  removeClient(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.business, PATTERNS.business.removeClient, {
      id,
      userId: user.id,
    });
  }

  @Post('projects')
  createProject(@User() user: { id: string }, @Body() dto: CreateProjectDto) {
    return call(this.business, PATTERNS.business.createProject, {
      userId: user.id,
      dto,
    });
  }

  @Get('projects')
  findAllProjects(
    @User() user: { id: string },
    @Query('status') status?: ProjectStatus,
  ) {
    return call(this.business, PATTERNS.business.findAllProjects, {
      userId: user.id,
      status,
    });
  }

  @Patch('projects/:id')
  updateProject(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProjectDto,
  ) {
    return call(this.business, PATTERNS.business.updateProject, {
      id,
      userId: user.id,
      dto,
    });
  }

  @Delete('projects/:id')
  removeProject(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.business, PATTERNS.business.removeProject, {
      id,
      userId: user.id,
    });
  }

  @Post('activities')
  createActivity(
    @User() user: { id: string },
    @Body() dto: CreateBusinessActivityDto,
  ) {
    return call(this.business, PATTERNS.business.createActivity, {
      userId: user.id,
      dto,
    });
  }

  @Get('activities')
  findAllActivities(
    @User() user: { id: string },
    @Query() query: DateRangeQuery,
    @Query('type') type?: BusinessActivityType,
    @Query('projectId') projectId?: string,
    @Query('clientId') clientId?: string,
  ) {
    return call(this.business, PATTERNS.business.findAllActivities, {
      userId: user.id,
      type,
      projectId,
      clientId,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }

  @Get('profit-loss')
  profitLoss(@User() user: { id: string }, @Query() query: DateRangeQuery) {
    return call(this.business, PATTERNS.business.profitLoss, {
      userId: user.id,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }

  @Get('activities/:id')
  findOneActivity(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.business, PATTERNS.business.findOneActivity, {
      id,
      userId: user.id,
    });
  }

  @Patch('activities/:id')
  updateActivity(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBusinessActivityDto,
  ) {
    return call(this.business, PATTERNS.business.updateActivity, {
      id,
      userId: user.id,
      dto,
    });
  }

  @Delete('activities/:id')
  removeActivity(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.business, PATTERNS.business.removeActivity, {
      id,
      userId: user.id,
    });
  }
}
