import { IsDay, MAX_AMOUNT } from '../../common/day.js';
import {
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  RELATIONSHIP_TYPES,
  type RelationshipType,
} from '../contact.entity.js';
import {
  SOCIAL_CATEGORIES,
  type SocialCategory,
} from '../social-activity.entity.js';

export class CreateContactDto {
  @IsString()
  @MaxLength(120)
  name: string;

  @IsOptional()
  @IsIn(RELATIONSHIP_TYPES)
  relationshipType?: RelationshipType;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string | null;
}

export class UpdateContactDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsIn(RELATIONSHIP_TYPES)
  relationshipType?: RelationshipType;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string | null;
}

export class CreateSocialActivityDto {
  @IsDay()
  date: string;

  @IsIn(SOCIAL_CATEGORIES)
  category: SocialCategory;

  @IsString()
  @MaxLength(150)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  location?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_AMOUNT)
  amount?: number;

  @IsOptional()
  @IsUUID()
  contactId?: string | null;

  @IsOptional()
  @IsUUID()
  daybookEntryId?: string | null;

  @IsOptional()
  @IsBoolean()
  recordFinance?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}

export class UpdateSocialActivityDto {
  @IsOptional()
  @IsDay()
  date?: string;

  @IsOptional()
  @IsIn(SOCIAL_CATEGORIES)
  category?: SocialCategory;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  location?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_AMOUNT)
  amount?: number;

  @IsOptional()
  @IsUUID()
  contactId?: string | null;

  @IsOptional()
  @IsUUID()
  daybookEntryId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}
