import { createService } from '../common/bootstrap.js';
import { HealthModule } from './health.module.js';

await createService('HEALTH', HealthModule);
