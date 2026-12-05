import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DaybookService } from './daybook.service.js';
import { DaybookController } from './daybook.controller.js';
import { DaybookEntry } from './daybook-entry.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([DaybookEntry])],
  providers: [DaybookService],
  controllers: [DaybookController],
  exports: [DaybookService],
})
export class DaybookModule {}
