import { Controller, Get, Param, ParseIntPipe, Query, DefaultValuePipe, Post, Body, Delete, Patch } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { ApiQuery } from '@nestjs/swagger';
import { ApiBody } from '@nestjs/swagger';
import { UpdatePatientDto } from '../dto/update-patient.dto';
import { CreatePatientDto } from '../dto/create-patient.dto'
@Controller('patients')
export class PatientsController {
    @Get('profile')
    getProfile() {
        return {
            message: 'Patient profile API working',
        };
    }
    constructor(
        private readonly patientsService: PatientsService,
    ) { }

    @Get('check')
    checkPatient() {
        const exists =
            this.patientsService.checkPatientExists('0912345678');

        return { exists };
    }
    @ApiQuery({
        name: 'page',
        required: false,
        type: Number,
    })
    @Get('search')
    searchPatients(@Query('name') name: string,
        @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,) {
        return {
            message: 'Search keywork received',
            keyword: name,
            page,
        };
    }

    @Get(':id')
    getPatientById(@Param('id', ParseIntPipe) id: number,) {
        return this.patientsService.getPatientById(id);
    }

    @Get()
    getAllPatients() {
        return this.patientsService.getAllPatients();
    }

    // @ApiBody({
    //     schema: {
    //         type: 'object',
    //         required: ['name'],
    //         properties: {
    //             name: {
    //                 type: 'string',
    //                 example: 'Pham Van D',
    //             },
    //         },
    //     },
    // })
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
    @ApiBody({
        schema: {
            type: 'object',
            required: ['name'],
            properties: {
                name: {
                    type: 'string',
                    example: 'Nguyen Van B',
                },
            },
        },
    })
    @Patch(':id')
    updatePatient(
        @Param('id', ParseIntPipe) id: number,
        @Body() updatePatientDto: UpdatePatientDto,
    ) {
        return this.patientsService.updatePatient(id, updatePatientDto.name,);
    }
}