import { createService } from '../common/bootstrap.js';
import { TransportModule } from './transport.module.js';

await createService('TRANSPORT', TransportModule);
