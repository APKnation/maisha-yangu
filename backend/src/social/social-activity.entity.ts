import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Contact } from './contact.entity.js';

export type SocialCategory =
  | 'family_visit'
  | 'friend_contact'
  | 'help_support'
  | 'contribution'
  | 'gift_given'
  | 'gift_received'
  | 'event';

export const SOCIAL_CATEGORIES: SocialCategory[] = [
  'family_visit',
  'friend_contact',
  'help_support',
  'contribution',
  'gift_given',
  'gift_received',
  'event',
];

@Entity('social_activities')
@Index(['userId', 'date'])
export class SocialActivity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column()
  date: string;

  @Column({ type: 'varchar', length: 30 })
  category: SocialCategory;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  location: string | null;

  /** Amount in Tanzanian shillings for contributions, support, or gifts. */
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  amount: number;

  @Column({ type: 'uuid', nullable: true })
  contactId: string | null;

  @ManyToOne(() => Contact, (contact) => contact.activities, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'contactId' })
  contact?: Contact | null;

  @Column({ type: 'uuid', nullable: true })
  financeTransactionId: string | null;

  @Column({ type: 'uuid', nullable: true })
  daybookEntryId: string | null;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
