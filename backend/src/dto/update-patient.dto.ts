import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdatePatientDto {
    @ApiPropertyOptional({ example: 'Nguyen Van B' })
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    name?: string;
}