import { createService } from '../common/bootstrap.js';
import { SocialModule } from './social.module.js';

await createService('SOCIAL', SocialModule);
