import { Module } from '@nestjs/common';
import { PatientsController } from './patients.controller';
import { PatientsService } from './patients.service';
import { PrismaService } from 'src/prisma/schema.service';
@Module({
  controllers: [PatientsController],
  providers: [PatientsService, PrismaService]
})
export class PatientsModule { }
