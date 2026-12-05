import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StatsService } from './stats.service.js';
import { StatsController } from './stats.controller.js';
import { Session } from '../sessions/session.entity.js';
import { BankrollTransaction } from '../bankroll/transaction.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Session, BankrollTransaction]),
  ],
  providers: [StatsService],
  controllers: [StatsController],
})
export class StatsModule {}
