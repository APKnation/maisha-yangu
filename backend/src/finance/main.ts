import { createService } from '../common/bootstrap.js';
import { FinanceModule } from './finance.module.js';

await createService('FINANCE', FinanceModule);
