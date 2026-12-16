import { createService } from '../common/bootstrap.js';
import { AuthModule } from './auth.module.js';

await createService('IDENTITY', AuthModule);
