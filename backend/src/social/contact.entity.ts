import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import type { SocialActivity } from './social-activity.entity.js';

export type RelationshipType =
  | 'family'
  | 'friend'
  | 'colleague'
  | 'community'
  | 'other';

export const RELATIONSHIP_TYPES: RelationshipType[] = [
  'family',
  'friend',
  'colleague',
  'community',
  'other',
];

@Entity('social_contacts')
@Index(['userId', 'name'])
export class Contact {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'varchar', length: 30, default: 'friend' })
  relationshipType: RelationshipType;

  @Column({ type: 'varchar', length: 40, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  notes: string | null;

  @OneToMany('SocialActivity', 'contact')
  activities?: SocialActivity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
