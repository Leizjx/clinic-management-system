import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/schema.service';
import { CreateDoctorDto } from '../doctors/dto/create-doctor.dto'
import { UpdateDoctorDto } from './dto/update-doctor.dto';
@Injectable()
export class DoctorsService {
    constructor(private readonly prisma: PrismaService) { }

    getAllDoctors() {
        return this.prisma.doctor.findMany();
    }
    createDoctor(dto: CreateDoctorDto) {
        return this.prisma.doctor.create({
            data: {
                name: dto.name,
                specialty: dto.specialty,
            },
        });
    }
    async getDoctorById(id: number) {
        const doctor = await this.prisma.doctor.findUnique({
            where: { id },
        });

        if (!doctor) {
            throw new NotFoundException('Không tìm thấy bác sĩ');
        }

        return doctor;
    }
    async updateDoctor(id: number, dto: UpdateDoctorDto) {
        const doctor = await this.prisma.doctor.findUnique({
            where: { id },
        });

        if (!doctor) {
            throw new NotFoundException('Không tìm thấy bác sĩ');
        }

        return this.prisma.doctor.update({
            where: { id },
            data: {
                ...(dto.name !== undefined ? { name: dto.name } : {}),
                ...(dto.specialty !== undefined
                    ? { specialty: dto.specialty }
                    : {}),
            },
        });
    }
    async deleteDoctor(id: number) {
        const doctor = await this.prisma.doctor.findUnique({
            where: { id },
        });

        if (!doctor) {
            throw new NotFoundException('Không tìm thấy bác sĩ');
        }

        return this.prisma.doctor.delete({
            where: { id },
        });
    }
}
