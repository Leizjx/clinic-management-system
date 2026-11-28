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
import { ApiBearerAuth } from '@nestjs/swagger';
import { PatientsService } from './patients.service';
import { UpdatePatientDto } from '../patients/dto/update-patient.dto';
import { CreatePatientDto } from '../patients/dto/create-patient.dto';
import { UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('patients')
export class PatientsController {
    constructor(
        private readonly patientsService: PatientsService,
    ) { }
    @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.DOCTOR)
    @Get(':id')
    getPatientById(@Param('id', ParseIntPipe) id: number,) {
        return this.patientsService.getPatientById(id);
    }
    @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.DOCTOR)
    @Get()
    getAllPatients() {
        return this.patientsService.getAllPatients();
    }
    @Roles(Role.ADMIN, Role.RECEPTIONIST)
    @Post()
    createPatient(@Body() dto: CreatePatientDto) {
        return this.patientsService.createPatient(dto);
    }
    @Roles(Role.ADMIN)
    @Delete(':id')
    deletePatient(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.patientsService.deletePatient(id);
    }
    @Roles(Role.ADMIN, Role.RECEPTIONIST)
    @Patch(':id')
    updatePatient(
        @Param('id', ParseIntPipe) id: number,
        @Body() updatePatientDto: UpdatePatientDto,
    ) {
        return this.patientsService.updatePatient(id, updatePatientDto.name,);
    }
}