import {
    IsInt,
    Min,
    IsString,
    IsNotEmpty,
    IsISO8601,
} from 'class-validator';

export class CreateDoctorTimeOffDto {
    @IsInt()
    @Min(1)
    doctorId: number;

    @IsISO8601({ strict: true })
    startTime: string;

    @IsISO8601({ strict: true })
    endTime: string;

    @IsString()
    @IsNotEmpty()
    reason: string;
}