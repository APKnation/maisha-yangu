import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERNS } from '../common/services.js';
import type { ProjectStatus } from './project.entity.js';
import {
  BusinessService,
  type BusinessActivityFilters,
} from './business.service.js';
import type {
  CreateBusinessActivityDto,
  CreateClientDto,
  CreateProjectDto,
  UpdateBusinessActivityDto,
  UpdateClientDto,
  UpdateProjectDto,
} from './dto/business.dto.js';

@Controller()
export class BusinessController {
  constructor(private readonly business: BusinessService) {}

  @MessagePattern(PATTERNS.ping)
  ping() {
    return 'ok';
  }

  @MessagePattern(PATTERNS.business.createClient)
  createClient(@Payload() data: { userId: string; dto: CreateClientDto }) {
    return this.business.createClient(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.business.findAllClients)
  findAllClients(@Payload() data: { userId: string }) {
    return this.business.findAllClients(data.userId);
  }

  @MessagePattern(PATTERNS.business.updateClient)
  updateClient(
    @Payload() data: { id: string; userId: string; dto: UpdateClientDto },
  ) {
    return this.business.updateClient(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.business.removeClient)
  async removeClient(@Payload() data: { id: string; userId: string }) {
    await this.business.removeClient(data.id, data.userId);
    return { message: `Client ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.business.createProject)
  createProject(@Payload() data: { userId: string; dto: CreateProjectDto }) {
    return this.business.createProject(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.business.findAllProjects)
  findAllProjects(
    @Payload() data: { userId: string; status?: ProjectStatus },
  ) {
    return this.business.findAllProjects(data.userId, data.status);
  }

  @MessagePattern(PATTERNS.business.updateProject)
  updateProject(
    @Payload() data: { id: string; userId: string; dto: UpdateProjectDto },
  ) {
    return this.business.updateProject(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.business.removeProject)
  async removeProject(@Payload() data: { id: string; userId: string }) {
    await this.business.removeProject(data.id, data.userId);
    return { message: `Project ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.business.createActivity)
  createActivity(
    @Payload() data: { userId: string; dto: CreateBusinessActivityDto },
  ) {
    return this.business.createActivity(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.business.findAllActivities)
  findAllActivities(@Payload() filters: BusinessActivityFilters) {
    return this.business.findAllActivities(filters.userId, filters);
  }

  @MessagePattern(PATTERNS.business.findOneActivity)
  findOneActivity(@Payload() data: { id: string; userId: string }) {
    return this.business.findOneActivity(data.id, data.userId);
  }

  @MessagePattern(PATTERNS.business.updateActivity)
  updateActivity(
    @Payload()
    data: { id: string; userId: string; dto: UpdateBusinessActivityDto },
  ) {
    return this.business.updateActivity(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.business.removeActivity)
  async removeActivity(@Payload() data: { id: string; userId: string }) {
    await this.business.removeActivity(data.id, data.userId);
    return { message: `Business activity ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.business.profitLoss)
  profitLoss(
    @Payload() data: { userId: string; startDate?: string; endDate?: string },
  ) {
    return this.business.profitLoss(data.userId, data.startDate, data.endDate);
  }
}
