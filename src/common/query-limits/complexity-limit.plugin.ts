import type { ApolloServerPlugin } from '@apollo/server';
import {
  getVariableValues,
  GraphQLError,
  type GraphQLSchema,
  type OperationDefinitionNode,
} from 'graphql';
import { getComplexity } from 'graphql-query-complexity';
import { estimateListComplexity } from './list-complexity.estimator.js';

// Without a status Apollo answers 500 to an error from a plugin.
function refuse(message: string, code: string): GraphQLError {
  return new GraphQLError(message, {
    extensions: { code, http: { status: 400 } },
  });
}

function hasWrongVariables(
  schema: GraphQLSchema,
  operation: OperationDefinitionNode,
  variables: Record<string, unknown>,
): boolean {
  const definitions = operation.variableDefinitions ?? [];
  return Boolean(
    getVariableValues(schema, definitions, variables).errors?.length,
  );
}

// A plugin and not a validation rule: the cost depends on the variables, and
// Apollo validates each query text only once.
export function createComplexityLimitPlugin(
  maxComplexity: number,
): ApolloServerPlugin {
  return {
    async requestDidStart() {
      return {
        async didResolveOperation({ schema, document, operation, request }) {
          const variables = request.variables ?? {};
          // In both cases nothing runs, and Apollo returns its own error.
          if (!operation || hasWrongVariables(schema, operation, variables)) {
            return;
          }

          let complexity: number;
          try {
            complexity = getComplexity({
              schema,
              query: document,
              variables,
              operationName: operation.name?.value,
              estimators: [estimateListComplexity],
            });
          } catch (error) {
            // For example a fragment that repeats too many times.
            throw error instanceof GraphQLError
              ? refuse(error.message, 'QUERY_TOO_COMPLEX')
              : error;
          }

          if (complexity > maxComplexity) {
            throw refuse(
              `The query has a complexity of ${complexity}. The limit is ${maxComplexity}.`,
              'QUERY_TOO_COMPLEX',
            );
          }
        },
      };
    },
  };
}
