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
  CreateGoalDto,
  CreateReflectionDto,
  UpdateGoalDto,
} from '../goals/dto/goals.dto.js';
import type { ReflectionType } from '../goals/development-reflection.entity.js';
import type {
  GoalDomain,
  GoalStatus,
  GoalTimeframe,
} from '../goals/goal.entity.js';

@Controller('goals')
@UseGuards(JwtAuthGuard)
export class GoalsHttpController {
  constructor(@Inject('GOALS') private readonly goals: ClientProxy) {}

  @Post()
  createGoal(@User() user: { id: string }, @Body() dto: CreateGoalDto) {
    return call(this.goals, PATTERNS.goals.createGoal, {
      userId: user.id,
      dto,
    });
  }

  @Get()
  findAllGoals(
    @User() user: { id: string },
    @Query('timeframe') timeframe?: GoalTimeframe,
    @Query('domain') domain?: GoalDomain,
    @Query('status') status?: GoalStatus,
  ) {
    return call(this.goals, PATTERNS.goals.findAllGoals, {
      userId: user.id,
      timeframe,
      domain,
      status,
    });
  }

  @Get('summary')
  summary(@User() user: { id: string }) {
    return call(this.goals, PATTERNS.goals.summary, { userId: user.id });
  }

  @Post('reflections')
  createReflection(
    @User() user: { id: string },
    @Body() dto: CreateReflectionDto,
  ) {
    return call(this.goals, PATTERNS.goals.createReflection, {
      userId: user.id,
      dto,
    });
  }

  @Get('reflections')
  findAllReflections(
    @User() user: { id: string },
    @Query('type') type?: ReflectionType,
  ) {
    return call(this.goals, PATTERNS.goals.findAllReflections, {
      userId: user.id,
      type,
    });
  }

  @Patch('reflections/:id')
  updateReflection(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateReflectionDto,
  ) {
    return call(this.goals, PATTERNS.goals.updateReflection, {
      id,
      userId: user.id,
      dto,
    });
  }

  @Delete('reflections/:id')
  removeReflection(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.goals, PATTERNS.goals.removeReflection, {
      id,
      userId: user.id,
    });
  }

  @Get(':id')
  findOneGoal(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.goals, PATTERNS.goals.findOneGoal, {
      id,
      userId: user.id,
    });
  }

  @Patch(':id')
  updateGoal(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateGoalDto,
  ) {
    return call(this.goals, PATTERNS.goals.updateGoal, {
      id,
      userId: user.id,
      dto,
    });
  }

  @Delete(':id')
  removeGoal(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.goals, PATTERNS.goals.removeGoal, {
      id,
      userId: user.id,
    });
  }
}
