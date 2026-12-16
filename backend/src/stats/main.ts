import { createService } from '../common/bootstrap.js';
import { StatsModule } from './stats.module.js';

await createService('STATS', StatsModule);
