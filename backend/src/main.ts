import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Tự động validate body request theo DTO
  //Them Phuong thuc ValidationPipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, //Loại bỏ các thuộc tính không được khai báo với decorator validation phù hợp trong DTO
      forbidNonWhitelisted: true,//	Trả lỗi 400 thay vì âm thầm loại bỏ thuộc tính không được phép
    }));

  //Cấu hình Swagger
  const config = new DocumentBuilder()
    .setTitle('Clinic Management System API')
    .setDescription('API documentation for Clinic Management System')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
