import { createService } from '../common/bootstrap.js';
import { DaybookModule } from './daybook.module.js';

await createService('JOURNAL', DaybookModule);
