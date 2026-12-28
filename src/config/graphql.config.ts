import { join } from 'node:path';
import type { ApolloDriverConfig } from '@nestjs/apollo';
import type { NodeEnvironment } from './environment.js';

export function createGraphqlOptions(
  environment: NodeEnvironment,
): Omit<ApolloDriverConfig, 'driver'> {
  const isDevelopment = environment === 'development';

  return {
    // The committed schema.gql is updated only while developing.
    // Elsewhere the schema stays in memory.
    autoSchemaFile: isDevelopment ? join(process.cwd(), 'schema.gql') : true,
    sortSchema: true,
    graphiql: isDevelopment,
    includeStacktraceInErrorResponses: false,
  };
}
