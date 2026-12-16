import { createService } from '../common/bootstrap.js';
import { BankrollModule } from './bankroll.module.js';

await createService('BANKROLL', BankrollModule);
