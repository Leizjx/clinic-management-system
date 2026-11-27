import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { CreateDoctorTimeOffDto } from './dto/create-doctor-time-off.dto';
import { UpdateDoctorTimeOffDto } from './dto/update-doctor-time-off.dto';
import { PrismaService } from '../prisma/schema.service';
import { TimeOffStatus } from '@prisma/client';

@Injectable()
export class DoctorTimeOffsService {
  constructor(private readonly prisma: PrismaService) { }

  async create(dto: CreateDoctorTimeOffDto) {
    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);

    // 1. Kiểm tra thời gian
    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start >= end
    ) {
      throw new BadRequestException(
        'Thời gian bắt đầu phải nhỏ hơn thời gian kết thúc',
      );
    }

    // 2. Kiểm tra bác sĩ
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: dto.doctorId },
    });

    if (!doctor) {
      throw new NotFoundException('Không tìm thấy bác sĩ');
    }

    // 3. Kiểm tra đơn xin nghỉ bị trùng
    const existingTimeOff =
      await this.prisma.doctorTimeOff.findFirst({
        where: {
          doctorId: dto.doctorId,
          status: {
            in: ['PENDING', 'APPROVED'],
          },
          startTime: { lt: end },
          endTime: { gt: start },
        },
      });

    if (existingTimeOff) {
      throw new ConflictException(
        'Thời gian xin nghỉ trùng với đơn đã tồn tại',
      );
    }

    // 4. Lưu đơn xin nghỉ
    return this.prisma.doctorTimeOff.create({
      data: {
        doctorId: dto.doctorId,
        startTime: start,
        endTime: end,
        reason: dto.reason,
        // status tự mặc định là PENDING trong Prisma
      },
    });
  }
  async approve(id: number) {
    const timeOff = await this.prisma.doctorTimeOff.findUnique({
      where: { id },
    });

    if (!timeOff) {
      throw new NotFoundException('Không tìm thấy đơn xin nghỉ');
    }

    if (timeOff.status !== 'PENDING') {
      throw new ConflictException('Đơn này đã được xử lý');
    }

    return this.prisma.doctorTimeOff.update({
      where: { id },
      data: { status: 'APPROVED' },
    });
  }
  async reject(id: number) {
    const timeOff = await this.prisma.doctorTimeOff.findUnique({
      where: { id },
    });

    if (!timeOff) {
      throw new NotFoundException('Không tìm thấy đơn xin nghỉ');
    }

    if (timeOff.status !== 'PENDING') {
      throw new ConflictException('Đơn này đã được xử lý');
    }

    return this.prisma.doctorTimeOff.update({
      where: { id },
      data: { status: 'REJECTED' },
    });
  }
  async cancel(id: number) {
    const timeOff = await this.prisma.doctorTimeOff.findUnique({
      where: { id },
    });

    if (!timeOff) {
      throw new NotFoundException('Không tìm thấy đơn xin nghỉ');
    }

    if (timeOff.status !== 'PENDING') {
      throw new ConflictException(
        'Chỉ được hủy đơn đang chờ duyệt',
      );
    }

    return this.prisma.doctorTimeOff.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });
  }
  findAll(status?: TimeOffStatus) {
    return this.prisma.doctorTimeOff.findMany({
      where: status ? { status } : {},
      include: {
        doctor: {
          select: {
            id: true,
            name: true,
            specialty: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
