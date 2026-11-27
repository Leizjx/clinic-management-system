import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';
import { CreatePatientDto } from './dto/create-patient.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }
  @Get('clinic')
  getClinicInfo() {
    return {
      id: 1,
      name: 'Phong kham Phuc Linh',
      address: '12 Nguyen Van Linh',
      status: 'active',
    };
  }

  // @Post('patients')
  // createPatient(
  //   @Body() patient: CreatePatientDto) {
  //   return {
  //     message: 'Patient received successfully',
  //     data: patient,
  //   };
  // }

}
