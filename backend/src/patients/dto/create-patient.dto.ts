import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreatePatientDto {
    @ApiProperty({ example: 'Nguyen Van A' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ example: '0912345678' })
    @IsString()
    @Matches(/^0\d{9}$/, {
        message: 'So dien thoai phai co 10 chu so va bat dau bang 0',
    })
    phone: string;
}