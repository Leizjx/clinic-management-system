import { Controller, Get, Post, Body, Query, ParseIntPipe } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { ApiQuery } from '@nestjs/swagger';
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) { }

  @Post()
  create(@Body() createAppointmentDto: CreateAppointmentDto) {
    return this.appointmentsService.create(createAppointmentDto);
  }
  @ApiQuery({ name: 'doctorId', required: false, type: Number })
  @ApiQuery({ name: 'patientId', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'date', required: false, type: String })
  @Get()
  findAll(
    @Query('doctorId', new ParseIntPipe({ optional: true }))
    doctorId?: number,

    @Query('patientId', new ParseIntPipe({ optional: true }))
    patientId?: number,

    @Query('status') status?: string,

    @Query('date') date?: string,
  ) {
    return this.appointmentsService.findAll(
      doctorId,
      patientId,
      status,
      date,
    );
  }
}
