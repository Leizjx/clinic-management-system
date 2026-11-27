import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator'

export class CreatePatientDto { //export class khai bao cac file khac co the su dung
    @ApiProperty({
        example: 'Nguyen Van A',
        description: 'Họ và tên bệnh nhân',
    })
    @IsString() //Yeu cau gia tri phai la chuoi
    @IsNotEmpty()//Khong dc de trong
    name!: string;//khai bao thuoc tinh kieu typescript


    @ApiProperty({
        example: '0912345678',
        description: 'Số điện thoại liên hệ'
    })
    @IsString()
    @IsNotEmpty()
    @Matches(/^0\d{9}$/, {
        message: 'Số điện thoại bao gồm 10 số và bắt đầu bằng số 0'
    })
    phone!: string;
}