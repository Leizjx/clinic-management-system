import {
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Body,
    Delete,
    Patch,
} from '@nestjs/common';

import { PatientsService } from './patients.service';
import { UpdatePatientDto } from '../patients/dto/update-patient.dto';
import { CreatePatientDto } from '../patients/dto/create-patient.dto';
@Controller('patients')
export class PatientsController {
    constructor(
        private readonly patientsService: PatientsService,
    ) { }
    @Get(':id')
    getPatientById(@Param('id', ParseIntPipe) id: number,) {
        return this.patientsService.getPatientById(id);
    }

    @Get()
    getAllPatients() {
        return this.patientsService.getAllPatients();
    }
    @Post()
    createPatient(@Body() dto: CreatePatientDto) {
        return this.patientsService.createPatient(dto);
    }
    @Delete(':id')
    deletePatient(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.patientsService.deletePatient(id);
    }
    @Patch(':id')
    updatePatient(
        @Param('id', ParseIntPipe) id: number,
        @Body() updatePatientDto: UpdatePatientDto,
    ) {
        return this.patientsService.updatePatient(id, updatePatientDto.name,);
    }
}