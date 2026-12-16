import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERNS } from '../common/services.js';
import { SocialService, type SocialFilters } from './social.service.js';
import type {
  CreateContactDto,
  CreateSocialActivityDto,
  UpdateContactDto,
  UpdateSocialActivityDto,
} from './dto/social.dto.js';

@Controller()
export class SocialController {
  constructor(private readonly social: SocialService) {}

  @MessagePattern(PATTERNS.ping)
  ping() {
    return 'ok';
  }

  @MessagePattern(PATTERNS.social.createContact)
  createContact(@Payload() data: { userId: string; dto: CreateContactDto }) {
    return this.social.createContact(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.social.findAllContacts)
  findAllContacts(@Payload() data: { userId: string }) {
    return this.social.findAllContacts(data.userId);
  }

  @MessagePattern(PATTERNS.social.updateContact)
  updateContact(
    @Payload() data: { id: string; userId: string; dto: UpdateContactDto },
  ) {
    return this.social.updateContact(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.social.removeContact)
  async removeContact(@Payload() data: { id: string; userId: string }) {
    await this.social.removeContact(data.id, data.userId);
    return { message: `Contact ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.social.createActivity)
  createActivity(
    @Payload() data: { userId: string; dto: CreateSocialActivityDto },
  ) {
    return this.social.createActivity(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.social.findAllActivities)
  findAllActivities(@Payload() filters: SocialFilters) {
    return this.social.findAllActivities(filters.userId, filters);
  }

  @MessagePattern(PATTERNS.social.findOneActivity)
  findOneActivity(@Payload() data: { id: string; userId: string }) {
    return this.social.findOneActivity(data.id, data.userId);
  }

  @MessagePattern(PATTERNS.social.updateActivity)
  updateActivity(
    @Payload()
    data: { id: string; userId: string; dto: UpdateSocialActivityDto },
  ) {
    return this.social.updateActivity(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.social.removeActivity)
  async removeActivity(@Payload() data: { id: string; userId: string }) {
    await this.social.removeActivity(data.id, data.userId);
    return { message: `Social activity ${data.id} deleted.` };
  }

  @MessagePattern(PATTERNS.social.summary)
  summary(
    @Payload() data: { userId: string; startDate?: string; endDate?: string },
  ) {
    return this.social.summary(data.userId, data.startDate, data.endDate);
  }
}
