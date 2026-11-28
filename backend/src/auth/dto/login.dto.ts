import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
    @ApiProperty({ example: 'doctor@clinic.com' })
    @IsEmail()
    email!: string;

    @ApiProperty({ example: 'ExamplePassword123!' })
    @IsString()
    @IsNotEmpty()
    password!: string;
}