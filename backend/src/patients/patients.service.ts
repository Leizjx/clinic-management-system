import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/schema.service';
import { CreatePatientDto } from '../dto/create-patient.dto'
@Injectable()
export class PatientsService {

    constructor(
        private readonly prisma: PrismaService,
    ) { }

    // 1. Mảng dữ liệu chung của class
    private readonly patients = [
        { id: 1, name: 'Nguyen Van A' },
        { id: 2, name: 'Tran Thi B' },
        { id: 3, name: 'Le Van C' },
    ];

    getAllPatients() {
        return this.prisma.patient.findMany();
    }

    checkPatientExists(phone: string): boolean {
        const existingPhones = ['0912345678'];

        return existingPhones.includes(phone);
    }

    async getPatientById(id: number) {
        const patient = await this.prisma.patient.findUnique({
            where: { id },
        });

        if (!patient) {
            throw new NotFoundException(
                'Không tìm thấy bệnh nhân',
            );
        }
        return patient;
    }
    async createPatient(dto: CreatePatientDto) {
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
            throw new NotFoundException(
                'Khong tim thay benh nhan',
            );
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
            throw new NotFoundException(
                'Không tìm thấy bệnh nhân'
            );
        }
        return this.prisma.patient.update({
            where: { id },
            data: {
                ...(name !== undefined ? { name } : {})
            },
        });
    }
}