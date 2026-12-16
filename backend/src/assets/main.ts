import { createService } from '../common/bootstrap.js';
import { AssetsModule } from './assets.module.js';

await createService('ASSETS', AssetsModule);
