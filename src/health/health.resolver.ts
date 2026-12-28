import { Query, Resolver } from '@nestjs/graphql';
import { HealthStatus } from './health-status.model.js';
import { HealthService } from './health.service.js';

@Resolver(() => HealthStatus)
export class HealthResolver {
  constructor(private readonly healthService: HealthService) {}

  @Query(() => HealthStatus)
  health(): HealthStatus {
    return this.healthService.check();
  }
}
