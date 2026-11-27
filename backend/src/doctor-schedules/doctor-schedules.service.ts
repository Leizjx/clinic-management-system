import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { CreateDoctorScheduleDto } from './dto/create-doctor-schedule.dto';
import { UpdateDoctorScheduleDto } from './dto/update-doctor-schedule.dto';
import { PrismaService } from 'src/prisma/schema.service';
@Injectable()
export class DoctorSchedulesService {
  constructor(private readonly prisma: PrismaService) { }
  async create(dto: CreateDoctorScheduleDto) {
    if (dto.startTime >= dto.endTime) {
      throw new BadRequestException(
        'Giờ bắt đầu phải nhỏ hơn giờ kết thúc',
      );
    }

    const doctor = await this.prisma.doctor.findUnique({
      where: { id: dto.doctorId },
    });

    if (!doctor) {
      throw new NotFoundException('Không tìm thấy bác sĩ');
    }

    const existingSchedule =
      await this.prisma.doctorSchedule.findFirst({
        where: {
          doctorId: dto.doctorId,
          dayOfWeek: dto.dayOfWeek,
          startTime: { lt: dto.endTime },
          endTime: { gt: dto.startTime },
        },
      });

    if (existingSchedule) {
      throw new ConflictException(
        'Ca làm việc bị trùng với ca đã tồn tại',
      );
    }

    return this.prisma.doctorSchedule.create({
      data: {
        doctorId: dto.doctorId,
        dayOfWeek: dto.dayOfWeek,
        startTime: dto.startTime,
        endTime: dto.endTime,
      },
    });
  }

  findAll() {
    return this.prisma.doctorSchedule.findMany({
      include: {
        doctor: {
          select: {
            id: true,
            name: true,
            specialty: true,
          },
        },
      },
      orderBy: [
        { dayOfWeek: 'asc' },
        { startTime: 'asc' },
      ],
    });
  }

  findByDoctorId(doctorId: number) {
    return this.prisma.doctorSchedule.findMany({
      where: {
        doctorId: doctorId,
      },
      orderBy: [
        { dayOfWeek: 'asc' },
        { startTime: 'asc' },
      ],
    });
  }
}
