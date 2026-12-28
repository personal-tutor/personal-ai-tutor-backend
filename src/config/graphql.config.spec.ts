import { createGraphqlOptions } from './graphql.config.js';

describe('createGraphqlOptions', () => {
  it.each(['development', 'test', 'production'] as const)(
    'hides stack traces in %s',
    (environment) => {
      const options = createGraphqlOptions(environment);

      expect(options.includeStacktraceInErrorResponses).toBe(false);
    },
  );

  it('writes schema.gql and serves GraphiQL in development', () => {
    const options = createGraphqlOptions('development');

    expect(options.autoSchemaFile).toMatch(/schema\.gql$/);
    expect(options.graphiql).toBe(true);
  });

  it.each(['test', 'production'] as const)(
    'writes no file and serves no GraphiQL in %s',
    (environment) => {
      const options = createGraphqlOptions(environment);

      expect(options.autoSchemaFile).toBe(true);
      expect(options.graphiql).toBe(false);
    },
  );
});
