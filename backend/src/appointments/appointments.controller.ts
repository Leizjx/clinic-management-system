import { Controller, Get, Post, Body, Query, ParseIntPipe, Patch, Param, ParseEnumPipe } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { ApiQuery } from '@nestjs/swagger';
import { AppointmentStatus } from '@prisma/client';
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) { }

  @Post()
  create(@Body() createAppointmentDto: CreateAppointmentDto) {
    return this.appointmentsService.create(createAppointmentDto);
  }
  @ApiQuery({ name: 'doctorId', required: false, type: Number })
  @ApiQuery({ name: 'patientId', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: AppointmentStatus })
  @ApiQuery({ name: 'date', required: false, type: String })
  @Get()
  findAll(
    @Query('doctorId', new ParseIntPipe({ optional: true }))
    doctorId?: number,

    @Query('patientId', new ParseIntPipe({ optional: true }))
    patientId?: number,

    @Query('status', new ParseEnumPipe(AppointmentStatus, { optional: true }))
    status?: AppointmentStatus,

    @Query('date') date?: string,
  ) {
    return this.appointmentsService.findAll(
      doctorId,
      patientId,
      status,
      date,
    );
  }
  @Patch(':id/confirm')
  confirm(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.appointmentsService.confirm(id);
  }
  @Patch(':id/cancel')
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.appointmentsService.cancel(id);
  }
  @Patch(':id/complete')
  complete(
    @Param('id', ParseIntPipe) id: number) {
    return this.appointmentsService.complete(id);
  }
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.appointmentsService.findOne(id);
  }
}
