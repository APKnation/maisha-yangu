import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BankrollService } from './bankroll.service.js';
import { BankrollController } from './bankroll.controller.js';
import { BankrollTransaction } from './transaction.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([BankrollTransaction])],
  providers: [BankrollService],
  controllers: [BankrollController],
  exports: [BankrollService],
})
export class BankrollModule {}
