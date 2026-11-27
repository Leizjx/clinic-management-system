import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/schema.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';


@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) { }
  async create(dto: CreateAppointmentDto) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: dto.patientId },
    });

    if (!patient) {
      throw new NotFoundException('Không tìm thấy bệnh nhân');
    }

    const doctor = await this.prisma.doctor.findUnique({
      where: { id: dto.doctorId },
    });

    if (!doctor) {
      throw new NotFoundException('Không tìm thấy bác sĩ');
    }
    const start = new Date(dto.appointmentDate);

    const end = new Date(
      start.getTime() + 30 * 60 * 1000,
    );
    if (Number.isNaN(start.getTime())) {
      throw new BadRequestException('Thời gian khám không hợp lệ');
    }

    if (start <= new Date()) {
      throw new BadRequestException(
        'Không thể đặt lịch khám trong quá khứ',
      );
    }
    const vnTime = new Date(
      start.getTime() + 7 * 60 * 60 * 1000,
    );

    const dayOfWeek = vnTime.getUTCDay();

    const startMinutes =
      vnTime.getUTCHours() * 60 + vnTime.getUTCMinutes();

    const endMinutes = startMinutes + 30;
    const schedules = await this.prisma.doctorSchedule.findMany({
      where: {
        doctorId: dto.doctorId,
        dayOfWeek,
      },
    });

    const isWithinSchedule = schedules.some((schedule) => {
      const [startHour, startMinute] = schedule.startTime
        .split(':')
        .map(Number);

      const [endHour, endMinute] = schedule.endTime
        .split(':')
        .map(Number);

      const shiftStart = startHour * 60 + startMinute;
      const shiftEnd = endHour * 60 + endMinute;

      return (
        startMinutes >= shiftStart &&
        endMinutes <= shiftEnd
      );
    });

    if (!isWithinSchedule) {
      throw new BadRequestException(
        'Thời gian khám nằm ngoài ca làm việc của bác sĩ',
      );
    }
    const approvedTimeOff = await this.prisma.doctorTimeOff.findFirst({
      where: {
        doctorId: dto.doctorId,
        status: 'APPROVED',
        startTime: { lt: end },
        endTime: { gt: start },
      },
    });

    if (approvedTimeOff) {
      throw new ConflictException(
        'Bác sĩ đã được duyệt nghỉ trong thời gian này',
      );
    }
    const existingAppointment = await this.prisma.appointment.findFirst({
      where: {
        doctorId: dto.doctorId,
        status: {
          not: 'CANCELLED',
        },
        appointmentDate: {
          lt: end,
          gt: new Date(start.getTime() - 30 * 60 * 1000),
        },
      },
    });

    if (existingAppointment) {
      throw new ConflictException(
        'Bác sĩ đã có lịch khám trong thời gian này',
      );
    }
    return this.prisma.appointment.create({
      data: {
        patientId: dto.patientId,
        doctorId: dto.doctorId,
        appointmentDate: start,
        durationMinutes: 30,
        status: 'PENDING',
      },
    });
  }
  async findAll(
    doctorId?: number,
    patientId?: number,
    status?: string,
    date?: string,
  ) {
    let dateFilter = {};

    if (date) {
      const startOfDay = new Date(`${date}T00:00:00+07:00`);

      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        Number.isNaN(startOfDay.getTime()) ||
        startOfDay.toISOString().slice(0, 10) === ''
      ) {
        throw new BadRequestException('Ngày khám không hợp lệ');
      }

      const endOfDay = new Date(
        startOfDay.getTime() + 24 * 60 * 60 * 1000,
      );

      dateFilter = {
        appointmentDate: {
          gte: startOfDay,
          lt: endOfDay,
        },
      };
    }

    return this.prisma.appointment.findMany({
      where: {
        ...(doctorId !== undefined ? { doctorId } : {}),
        ...(patientId !== undefined ? { patientId } : {}),
        ...(status ? { status } : {}),
        ...dateFilter,
      },
      include: {
        patient: true,
        doctor: true,
      },
      orderBy: {
        appointmentDate: 'asc',
      },
    });
  }
}
