
import {
    Controller,
    Get,
    Body,
    Post,
    Param,
    ParseIntPipe,
    Patch,
    Delete,
    UseGuards,
} from '@nestjs/common';

import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';

import { DoctorsService } from './doctors.service';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Doctors')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('doctors')
export class DoctorsController {
    constructor(
        private readonly doctorsService: DoctorsService,
    ) { }

    // Xem danh sách bác sĩ
    @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.DOCTOR)
    @Get()
    getAllDoctors() {
        return this.doctorsService.getAllDoctors();
    }

    // Thêm bác sĩ - chỉ ADMIN
    @Roles(Role.ADMIN)
    @Post()
    createDoctor(@Body() dto: CreateDoctorDto) {
        return this.doctorsService.createDoctor(dto);
    }

    // Xem chi tiết bác sĩ
    @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.DOCTOR)
    @Get(':id')
    getDoctorById(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.doctorsService.getDoctorById(id);
    }

    // Cập nhật bác sĩ - chỉ ADMIN
    @Roles(Role.ADMIN)
    @Patch(':id')
    updateDoctor(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateDoctorDto,
    ) {
        return this.doctorsService.updateDoctor(id, dto);
    }

    // Xóa bác sĩ - chỉ ADMIN
    @Roles(Role.ADMIN)
    @Delete(':id')
    deleteDoctor(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.doctorsService.deleteDoctor(id);
    }
}
