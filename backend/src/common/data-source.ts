import { DataSource } from 'typeorm';
import { User } from '../users/user.entity.js';
import { Session } from '../sessions/session.entity.js';
import { BankrollTransaction } from '../bankroll/transaction.entity.js';
import { DaybookEntry } from '../daybook/daybook-entry.entity.js';
import { FinanceRecord } from '../finance/finance-record.entity.js';
import { HouseholdItem } from '../household/household-item.entity.js';
import { HouseholdLog } from '../household/household-log.entity.js';
import { HealthLog } from '../health/health-log.entity.js';
import { TransportLog } from '../transport/transport-log.entity.js';
import { Client } from '../business/client.entity.js';
import { Project } from '../business/project.entity.js';
import { BusinessActivity } from '../business/business-activity.entity.js';
import { LearningLog } from '../learning/learning-log.entity.js';
import { Contact } from '../social/contact.entity.js';
import { SocialActivity } from '../social/social-activity.entity.js';
import { Asset } from '../assets/asset.entity.js';
import { AssetMaintenance } from '../assets/asset-maintenance.entity.js';
import { TimeEntry } from '../time/time-entry.entity.js';
import { Goal } from '../goals/goal.entity.js';
import { DevelopmentReflection } from '../goals/development-reflection.entity.js';

/** TypeORM CLI DataSource for running migrations when DB_SYNC=false. */
export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USERNAME ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'postgres',
  database: process.env.DB_DATABASE ?? 'pocket',
  entities: [
    User,
    Session,
    BankrollTransaction,
    DaybookEntry,
    FinanceRecord,
    HouseholdItem,
    HouseholdLog,
    HealthLog,
    TransportLog,
    Client,
    Project,
    BusinessActivity,
    LearningLog,
    Contact,
    SocialActivity,
    Asset,
    AssetMaintenance,
    TimeEntry,
    Goal,
    DevelopmentReflection,
  ],
  migrations: ['dist/migrations/*.js'],
});
