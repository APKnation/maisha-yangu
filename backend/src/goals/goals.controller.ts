import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERNS } from '../common/services.js';
import type { ReflectionType } from './development-reflection.entity.js';
import { GoalsService, type GoalFilters } from './goals.service.js';
import type {
  CreateGoalDto,
  CreateReflectionDto,
  UpdateGoalDto,
} from './dto/goals.dto.js';

@Controller()
export class GoalsController {
  constructor(private readonly goals: GoalsService) {}

  @MessagePattern(PATTERNS.ping)
  ping() {
    return 'ok';
  }

  @MessagePattern(PATTERNS.goals.createGoal)
  createGoal(@Payload() data: { userId: string; dto: CreateGoalDto }) {
    return this.goals.createGoal(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.goals.findAllGoals)
  findAllGoals(@Payload() filters: GoalFilters) {
    return this.goals.findAllGoals(filters.userId, filters);
  }

  @MessagePattern(PATTERNS.goals.findOneGoal)
  findOneGoal(@Payload() data: { id: string; userId: string }) {
    return this.goals.findOneGoal(data.id, data.userId);
  }

  @MessagePattern(PATTERNS.goals.updateGoal)
  updateGoal(
    @Payload() data: { id: string; userId: string; dto: UpdateGoalDto },
  ) {
    return this.goals.updateGoal(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.goals.removeGoal)
  async removeGoal(@Payload() data: { id: string; userId: string }) {
    await this.goals.removeGoal(data.id, data.userId);
    return { message: `Goal ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.goals.createReflection)
  createReflection(
    @Payload() data: { userId: string; dto: CreateReflectionDto },
  ) {
    return this.goals.createReflection(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.goals.findAllReflections)
  findAllReflections(
    @Payload() data: { userId: string; type?: ReflectionType },
  ) {
    return this.goals.findAllReflections(data.userId, data.type);
  }

  @MessagePattern(PATTERNS.goals.updateReflection)
  updateReflection(
    @Payload()
    data: { id: string; userId: string; dto: Partial<CreateReflectionDto> },
  ) {
    return this.goals.updateReflection(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.goals.removeReflection)
  async removeReflection(@Payload() data: { id: string; userId: string }) {
    await this.goals.removeReflection(data.id, data.userId);
    return { message: `Reflection ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.goals.summary)
  summary(@Payload() data: { userId: string }) {
    return this.goals.summary(data.userId);
  }
}
