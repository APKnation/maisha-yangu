import { createService } from '../common/bootstrap.js';
import { SessionsModule } from './sessions.module.js';

await createService('SESSIONS', SessionsModule);
