import { IsInt, IsISO8601, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAppointmentDto {
    @ApiProperty({ example: 1 })
    @IsInt()
    @Min(1)
    patientId: number;

    @ApiProperty({ example: 2 })
    @IsInt()
    @Min(1)
    doctorId: number;

    @ApiProperty({
        example: '2026-12-01T08:00:00+07:00',
    })
    @IsISO8601()
    appointmentDate: string;
}