import { Injectable } from '@nestjs/common';
import { HealthStatus } from './health-status.model.js';

@Injectable()
export class HealthService {
  check(): HealthStatus {
    return { status: 'ok' };
  }
}
