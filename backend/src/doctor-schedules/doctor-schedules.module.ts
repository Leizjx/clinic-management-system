import { Module } from '@nestjs/common';
import { DoctorSchedulesService } from './doctor-schedules.service';
import { DoctorSchedulesController } from './doctor-schedules.controller';
import { PrismaService } from '../prisma/schema.service';

@Module({
  controllers: [DoctorSchedulesController],
  providers: [DoctorSchedulesService, PrismaService],
})
export class DoctorSchedulesModule { }