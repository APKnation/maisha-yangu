import { createService } from '../common/bootstrap.js';
import { HouseholdModule } from './household.module.js';

await createService('HOUSEHOLD', HouseholdModule);
