
import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/schema.service';
import { CreatePatientDto } from '../patients/dto/create-patient.dto';

@Injectable()
export class PatientsService {
    constructor(private readonly prisma: PrismaService) { }

    getAllPatients() {
        return this.prisma.patient.findMany();
    }

    async getPatientById(id: number) {
        const patient = await this.prisma.patient.findUnique({
            where: { id },
        });

        if (!patient) {
            throw new NotFoundException('Không tìm thấy bệnh nhân');
        }

        return patient;
    }

    createPatient(dto: CreatePatientDto) {
        return this.prisma.patient.create({
            data: {
                name: dto.name,
                phone: dto.phone,
            },
        });
    }

    async deletePatient(id: number) {
        const patient = await this.prisma.patient.findUnique({
            where: { id },
        });

        if (!patient) {
            throw new NotFoundException('Không tìm thấy bệnh nhân');
        }

        return this.prisma.patient.delete({
            where: { id },
        });
    }

    async updatePatient(id: number, name?: string) {
        const patient = await this.prisma.patient.findUnique({
            where: { id },
        });

        if (!patient) {
            throw new NotFoundException('Không tìm thấy bệnh nhân');
        }

        return this.prisma.patient.update({
            where: { id },
            data: {
                ...(name !== undefined ? { name } : {}),
            },
        });
    }
}
