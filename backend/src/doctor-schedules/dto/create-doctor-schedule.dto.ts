import {
    IsInt,
    Min,
    Max,
    IsString,
    Matches,
} from 'class-validator';

export class CreateDoctorScheduleDto {
    @IsInt()
    @Min(1)
    doctorId: number;

    @IsInt()
    @Min(0)
    @Max(6)
    dayOfWeek: number;

    @IsString()
    @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    startTime: string;

    @IsString()
    @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    endTime: string;
}