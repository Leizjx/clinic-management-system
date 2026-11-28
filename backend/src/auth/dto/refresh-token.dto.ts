import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RefreshTokenDto {
    @ApiProperty({
        description: 'Refresh Token nhận được khi đăng nhập',
    })
    @IsString()
    @IsNotEmpty()
    refreshToken!: string;
}
