import { Module } from '@nestjs/common';
import { DoctorTimeOffsService } from './doctor-time-offs.service';
import { DoctorTimeOffsController } from './doctor-time-offs.controller';
import { PrismaService } from '../prisma/schema.service';

@Module({
  controllers: [DoctorTimeOffsController],
  providers: [DoctorTimeOffsService, PrismaService],
})
export class DoctorTimeOffsModule { }