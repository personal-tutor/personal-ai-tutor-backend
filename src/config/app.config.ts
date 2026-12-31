import type { NestExpressApplication } from '@nestjs/platform-express';

// The largest valid plan does not fit into the default limit of 100 kB.
export function configureApp(app: NestExpressApplication): void {
  app.useBodyParser('json', { limit: '1mb' });
}
