import { createService } from '../common/bootstrap.js';
import { LearningModule } from './learning.module.js';

await createService('LEARNING', LearningModule);
