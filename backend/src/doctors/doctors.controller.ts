import { Controller, Get, Body, Post, Param, ParseIntPipe, Patch, Delete } from '@nestjs/common';
import { DoctorsService } from './doctors.service';
import { CreateDoctorDto } from '../doctors/dto/create-doctor.dto'
import { UpdateDoctorDto } from './dto/update-doctor.dto';
@Controller('doctors')
export class DoctorsController {
    constructor(private readonly doctorsService: DoctorsService) { }

    @Get()
    getAllDoctors() {
        return this.doctorsService.getAllDoctors();
    }
    @Post()
    createDoctor(@Body() dto: CreateDoctorDto) {
        return this.doctorsService.createDoctor(dto);
    }
    @Get(':id')
    getDoctorById(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.doctorsService.getDoctorById(id)
    }
    @Patch(':id')
    updateDoctor(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateDoctorDto,
    ) {
        return this.doctorsService.updateDoctor(id, dto);
    }
    @Delete(':id')
    deleteDoctor(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.doctorsService.deleteDoctor(id);
    }
}