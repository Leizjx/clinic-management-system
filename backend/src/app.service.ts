import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): object {
    return {
      name: 'clinic Management System',
      version: '1.0.0',
      status: 'running',
    }
  };
}
