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
  CreateContactDto,
  CreateSocialActivityDto,
  UpdateContactDto,
  UpdateSocialActivityDto,
} from '../social/dto/social.dto.js';
import type { SocialCategory } from '../social/social-activity.entity.js';
import { DateRangeQuery } from './query.dto.js';

@Controller('social')
@UseGuards(JwtAuthGuard)
export class SocialHttpController {
  constructor(@Inject('SOCIAL') private readonly social: ClientProxy) {}

  @Post('contacts')
  createContact(@User() user: { id: string }, @Body() dto: CreateContactDto) {
    return call(this.social, PATTERNS.social.createContact, {
      userId: user.id,
      dto,
    });
  }

  @Get('contacts')
  findAllContacts(@User() user: { id: string }) {
    return call(this.social, PATTERNS.social.findAllContacts, {
      userId: user.id,
    });
  }

  @Patch('contacts/:id')
  updateContact(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateContactDto,
  ) {
    return call(this.social, PATTERNS.social.updateContact, {
      id,
      userId: user.id,
      dto,
    });
  }

  @Delete('contacts/:id')
  removeContact(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.social, PATTERNS.social.removeContact, {
      id,
      userId: user.id,
    });
  }

  @Post('activities')
  createActivity(
    @User() user: { id: string },
    @Body() dto: CreateSocialActivityDto,
  ) {
    return call(this.social, PATTERNS.social.createActivity, {
      userId: user.id,
      dto,
    });
  }

  @Get('activities')
  findAllActivities(
    @User() user: { id: string },
    @Query() query: DateRangeQuery,
    @Query('category') category?: SocialCategory,
    @Query('contactId') contactId?: string,
  ) {
    return call(this.social, PATTERNS.social.findAllActivities, {
      userId: user.id,
      category,
      contactId,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }

  @Get('summary')
  summary(@User() user: { id: string }, @Query() query: DateRangeQuery) {
    return call(this.social, PATTERNS.social.summary, {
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
    return call(this.social, PATTERNS.social.findOneActivity, {
      id,
      userId: user.id,
    });
  }

  @Patch('activities/:id')
  updateActivity(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSocialActivityDto,
  ) {
    return call(this.social, PATTERNS.social.updateActivity, {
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
    return call(this.social, PATTERNS.social.removeActivity, {
      id,
      userId: user.id,
    });
  }
}
