import { Module } from '@nestjs/common';
import { PatientsModule } from './patients/patients.module';
import { DoctorsModule } from './doctors/doctors.module';
import { DoctorSchedulesModule } from './doctor-schedules/doctor-schedules.module';
import { DoctorTimeOffsModule } from './doctor-time-offs/doctor-time-offs.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [PatientsModule, DoctorsModule, DoctorSchedulesModule, DoctorTimeOffsModule, AppointmentsModule, AuthModule],
})
export class AppModule { }
