import { createService } from '../common/bootstrap.js';
import { TimeModule } from './time.module.js';

await createService('TIME', TimeModule);
