import { PartialType } from '@nestjs/swagger';
import { CreateDoctorTimeOffDto } from './create-doctor-time-off.dto';

export class UpdateDoctorTimeOffDto extends PartialType(CreateDoctorTimeOffDto) {}
