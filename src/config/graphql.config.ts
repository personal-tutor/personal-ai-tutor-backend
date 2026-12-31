import { join } from 'node:path';
import type { ApolloDriverConfig } from '@nestjs/apollo';
import { createComplexityLimitPlugin } from '../common/query-limits/complexity-limit.plugin.js';
import { createDepthLimitRule } from '../common/query-limits/depth-limit.rule.js';
import {
  MAX_QUERY_COMPLEXITY,
  MAX_QUERY_DEPTH,
  MAX_QUERY_TOKENS,
} from '../common/query-limits/query-limits.js';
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
    parseOptions: { maxTokens: MAX_QUERY_TOKENS },
    validationRules: [createDepthLimitRule(MAX_QUERY_DEPTH)],
    plugins: [createComplexityLimitPlugin(MAX_QUERY_COMPLEXITY)],
  };
}
