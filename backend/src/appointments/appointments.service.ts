
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import {
  AppointmentStatus,
  TimeOffStatus,
} from '@prisma/client';

import { PrismaService } from '../prisma/schema.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) { }

  // 1. TẠO LỊCH HẸN
  async create(dto: CreateAppointmentDto) {
    // Kiểm tra bệnh nhân
    const patient = await this.prisma.patient.findUnique({
      where: { id: dto.patientId },
    });

    if (!patient) {
      throw new NotFoundException('Không tìm thấy bệnh nhân');
    }

    // Kiểm tra bác sĩ
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: dto.doctorId },
    });

    if (!doctor) {
      throw new NotFoundException('Không tìm thấy bác sĩ');
    }

    // Kiểm tra thời gian khám
    const start = new Date(dto.appointmentDate);

    if (Number.isNaN(start.getTime())) {
      throw new BadRequestException(
        'Thời gian khám không hợp lệ',
      );
    }

    if (start <= new Date()) {
      throw new BadRequestException(
        'Không thể đặt lịch khám trong quá khứ',
      );
    }

    const durationMinutes = 30;

    const end = new Date(
      start.getTime() + durationMinutes * 60 * 1000,
    );

    // Chuyển sang giờ Việt Nam (UTC+7)
    const vnTime = new Date(
      start.getTime() + 7 * 60 * 60 * 1000,
    );

    const dayOfWeek = vnTime.getUTCDay();

    const startMinutes =
      vnTime.getUTCHours() * 60 +
      vnTime.getUTCMinutes();

    const endMinutes = startMinutes + durationMinutes;

    // Kiểm tra ca làm việc của bác sĩ
    const schedules =
      await this.prisma.doctorSchedule.findMany({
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

    // Kiểm tra lịch nghỉ đã được duyệt
    const approvedTimeOff =
      await this.prisma.doctorTimeOff.findFirst({
        where: {
          doctorId: dto.doctorId,
          status: TimeOffStatus.APPROVED,
          startTime: { lt: end },
          endTime: { gt: start },
        },
      });

    if (approvedTimeOff) {
      throw new ConflictException(
        'Bác sĩ đã được duyệt nghỉ trong thời gian này',
      );
    }

    // Kiểm tra xung đột lịch khám
    const existingAppointment =
      await this.prisma.appointment.findFirst({
        where: {
          doctorId: dto.doctorId,
          status: {
            not: AppointmentStatus.CANCELLED,
          },
          appointmentDate: {
            lt: end,
            gt: new Date(
              start.getTime() -
              durationMinutes * 60 * 1000,
            ),
          },
        },
      });

    if (existingAppointment) {
      throw new ConflictException(
        'Bác sĩ đã có lịch khám trong thời gian này',
      );
    }

    // Tạo lịch hẹn
    return this.prisma.appointment.create({
      data: {
        patientId: dto.patientId,
        doctorId: dto.doctorId,
        appointmentDate: start,
        durationMinutes,
        status: AppointmentStatus.PENDING,
      },
    });
  }

  // 2. LẤY DANH SÁCH VÀ LỌC LỊCH HẸN
  async findAll(
    doctorId?: number,
    patientId?: number,
    status?: AppointmentStatus,
    date?: string,
  ) {
    let dateFilter = {};

    if (date) {
      // Kiểm tra định dạng ngày
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new BadRequestException(
          'Ngày khám phải có định dạng YYYY-MM-DD',
        );
      }

      // Bắt đầu ngày theo giờ Việt Nam
      const startOfDay = new Date(
        `${date}T00:00:00+07:00`,
      );

      if (Number.isNaN(startOfDay.getTime())) {
        throw new BadRequestException(
          'Ngày khám không hợp lệ',
        );
      }

      // Kiểm tra ngày thực tế, ví dụ 2026-02-30
      const vietnamDate = new Date(
        startOfDay.getTime() + 7 * 60 * 60 * 1000,
      )
        .toISOString()
        .slice(0, 10);

      if (vietnamDate !== date) {
        throw new BadRequestException(
          'Ngày khám không tồn tại',
        );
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
        ...(status !== undefined ? { status } : {}),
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

  // 3. XÁC NHẬN LỊCH HẸN
  async confirm(id: number) {
    const appointment =
      await this.prisma.appointment.findUnique({
        where: { id },
      });

    if (!appointment) {
      throw new NotFoundException(
        'Không tìm thấy lịch hẹn',
      );
    }

    if (appointment.status !== AppointmentStatus.PENDING) {
      throw new ConflictException(
        'Chỉ có thể xác nhận lịch hẹn đang chờ xử lý',
      );
    }

    return this.prisma.appointment.update({
      where: { id },
      data: {
        status: AppointmentStatus.CONFIRMED,
      },
    });
  }

  // 4. HỦY LỊCH HẸN
  async cancel(id: number) {
    const appointment =
      await this.prisma.appointment.findUnique({
        where: { id },
      });

    if (!appointment) {
      throw new NotFoundException(
        'Không tìm thấy lịch hẹn',
      );
    }

    // Chỉ cho phép hủy PENDING hoặc CONFIRMED
    if (
      appointment.status !== AppointmentStatus.PENDING &&
      appointment.status !== AppointmentStatus.CONFIRMED
    ) {
      throw new ConflictException(
        'Chỉ có thể hủy lịch hẹn đang chờ hoặc đã xác nhận',
      );
    }

    return this.prisma.appointment.update({
      where: { id },
      data: {
        status: AppointmentStatus.CANCELLED,
      },
    });
  }
  async complete(id: number) {
    // 1. Tìm lịch hẹn theo ID
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
    });
    // 2. Không tồn tại -> 404
    if (!appointment) {
      throw new NotFoundException('Không tồn tại')
    }
    // 3. Chỉ cho phép CONFIRMED -> 409 nếu sai
    if (appointment.status !== AppointmentStatus.CONFIRMED) {
      throw new ConflictException('Chỉ có thể hoàn thành lịch hẹn đã xác nhận',

      );
    }
    // 4. Cập nhật thành AppointmentStatus.COMPLETED
    return this.prisma.appointment.update({
      where: { id },
      data: {
        status: AppointmentStatus.COMPLETED,
      },
    });
  }
  async findOne(id: number) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: true,
      },
    });

    if (!appointment) {
      throw new NotFoundException('Không tìm thấy lịch hẹn');
    }

    return appointment;
  }
}
