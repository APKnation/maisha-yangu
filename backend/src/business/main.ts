import { createService } from '../common/bootstrap.js';
import { BusinessModule } from './business.module.js';

await createService('BUSINESS', BusinessModule);
