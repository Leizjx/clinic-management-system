import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  ParseEnumPipe,
  Query,
} from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
import { DoctorTimeOffsService } from './doctor-time-offs.service';
import { CreateDoctorTimeOffDto } from './dto/create-doctor-time-off.dto';
import { TimeOffStatus } from '@prisma/client';
@Controller('doctor-time-offs')
export class DoctorTimeOffsController {
  constructor(
    private readonly doctorTimeOffsService: DoctorTimeOffsService,
  ) { }

  @Post()
  create(@Body() dto: CreateDoctorTimeOffDto) {
    return this.doctorTimeOffsService.create(dto);
  }

  @Patch(':id/approve')
  approve(@Param('id', ParseIntPipe) id: number) {
    return this.doctorTimeOffsService.approve(id);
  }
  @Patch(':id/reject')
  reject(@Param('id', ParseIntPipe) id: number) {
    return this.doctorTimeOffsService.reject(id);
  }
  @Patch(':id/cancel')
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.doctorTimeOffsService.cancel(id);
  }
  @ApiQuery({
    name: 'status',
    enum: TimeOffStatus,
    required: false,
  })
  @Get()
  findAll(
    @Query(
      'status',
      new ParseEnumPipe(TimeOffStatus, { optional: true }),
    )
    status?: TimeOffStatus,
  ) {
    return this.doctorTimeOffsService.findAll(status);
  }
}