import { createService } from '../common/bootstrap.js';
import { GoalsModule } from './goals.module.js';

await createService('GOALS', GoalsModule);
