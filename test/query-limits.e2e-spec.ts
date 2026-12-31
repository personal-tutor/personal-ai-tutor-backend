import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getIntrospectionQuery } from 'graphql';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { HealthService } from '../src/health/health.service.js';

// Every field of the topic list.
const allTopicFields = `
  edges {
    cursor
    node {
      id
      name
      status
      memoryState
      passedSubtopicCount
      subtopicCount
      sections { id title subtopics { id title state } }
      nextSubtopic { id title state }
    }
  }
  pageInfo { hasNextPage endCursor }
  totalCount
`;

const fullPage = (field: string) =>
  `${field}(first: 100) { ${allTopicFields} }`;

describe('query limits', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  function send(
    query: string,
    variables: Record<string, unknown> = {},
    operationName?: string,
  ) {
    return request(app.getHttpServer())
      .post('/graphql')
      .send({ query, variables, operationName });
  }

  it('accepts the full topic list with first: 100', async () => {
    const response = await send(`query { ${fullPage('topics')} }`);

    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.topics.totalCount).toBe(0);
  });

  it('accepts both full topic lists in one query', async () => {
    const response = await send(
      `query { ${fullPage('topics')} ${fullPage('archivedTopics')} }`,
    );

    expect(response.body.errors).toBeUndefined();
  });

  it('refuses a query above the complexity limit and runs no resolver', async () => {
    const check = vi.spyOn(app.get(HealthService), 'check');

    const response = await send(
      `query { health { status } a: ${fullPage('topics')} b: ${fullPage('topics')} c: ${fullPage('topics')} }`,
    );

    expect(response.status).toBe(400);
    expect(response.body.data).toBeUndefined();
    expect(response.body.errors).toEqual([
      {
        message: 'The query has a complexity of 7205. The limit is 5000.',
        extensions: { code: 'QUERY_TOO_COMPLEX' },
      },
    ]);
    expect(check).not.toHaveBeenCalled();
    check.mockRestore();
  });

  it.each([
    ['a variable', 'query ($n: Int!)', { n: 100 }],
    ['a variable default', 'query ($n: Int! = 100)', {}],
  ])('counts first from %s', async (_case, operation, variables) => {
    const list = `topics(first: $n) { ${allTopicFields} }`;
    const response = await send(
      `${operation} { ...Lists } fragment Lists on Query { a: ${list} b: ${list} c: ${list} }`,
      variables,
    );

    expect(response.body.errors[0].extensions.code).toBe('QUERY_TOO_COMPLEX');
  });

  it('does not let a negative first lower the cost of other fields', async () => {
    const response = await send(
      `query { a: ${fullPage('topics')} b: ${fullPage('topics')} c: ${fullPage('topics')}
        d: topics(first: -100000) { totalCount } }`,
    );

    expect(response.body.errors[0].extensions.code).toBe('QUERY_TOO_COMPLEX');
  });

  it('counts aliases of __typename', async () => {
    const names = Array.from(
      { length: 60 },
      (_value, i) => `t${i}: __typename`,
    );

    const response = await send(
      `query { topics(first: 100) { edges { node { ${names.join(' ')} } } } }`,
    );

    expect(response.body.errors[0].extensions.code).toBe('QUERY_TOO_COMPLEX');
  });

  it('stops reading a query that is too long', async () => {
    const response = await send(`query { ${'__typename '.repeat(2000)}}`);

    expect(response.status).toBe(400);
    expect(response.body.errors[0].extensions.code).toBe(
      'GRAPHQL_PARSE_FAILED',
    );
  });

  it('counts only the operation that runs', async () => {
    const response = await send(
      `query Small { health { status } }
       query Big { a: ${fullPage('topics')} b: ${fullPage('topics')} c: ${fullPage('topics')} }`,
      {},
      'Small',
    );

    expect(response.body.errors).toBeUndefined();
  });

  it('refuses a fragment that repeats too often', async () => {
    const fragments = Array.from(
      { length: 20 },
      (_value, index) =>
        `fragment F${index} on Query { ...F${index + 1} ...F${index + 1} }`,
    ).join(' ');

    const response = await send(
      `query { ...F0 } ${fragments} fragment F20 on Query { health { status } }`,
    );

    expect(response.status).toBe(400);
    expect(response.body.data).toBeUndefined();
    expect(response.body.errors[0].extensions.code).toBe('QUERY_TOO_COMPLEX');
  });

  it('refuses a query above the depth limit', async () => {
    const response = await send(
      'query { topics { edges { node { a { b { c { d { e { f } } } } } } } } }',
    );

    expect(response.body.data).toBeUndefined();
    expect(response.body.errors).toContainEqual(
      expect.objectContaining({
        message: 'The query is 9 levels deep. The limit is 8.',
      }),
    );
  });

  it.each(['first: 101', 'first: 1000000'])(
    'names the page size limit for a full list with %s',
    async (argument) => {
      const response = await send(
        `query { topics(${argument}) { ${allTopicFields} } }`,
      );

      expect(response.body.errors[0].extensions.code).toBe('BAD_REQUEST');
      expect(response.body.errors[0].extensions.originalError.message).toEqual([
        'first must not be greater than 100',
      ]);
    },
  );

  it('keeps the error of a wrong variable', async () => {
    const response = await send(
      'query ($n: Int!) { topics(first: $n) { totalCount } }',
      { n: 'many' },
    );

    expect(response.body.errors[0].extensions.code).toBe('BAD_USER_INPUT');
  });

  // Skipping the cost check here would let the other fields of the query run.
  it.each([
    ['first', 'query ($v: Int) { topics(first: $v) { totalCount } }'],
    [
      'a directive',
      'query ($v: Boolean = true) { health @include(if: $v) { status } }',
    ],
  ])('returns BAD_USER_INPUT for null in %s', async (_case, query) => {
    const response = await send(query, { v: null });

    expect(response.status).toBe(400);
    expect(response.body.data).toBeUndefined();
    expect(response.body.errors[0].extensions.code).toBe('BAD_USER_INPUT');
  });

  it('accepts the introspection query of GraphiQL', async () => {
    const response = await send(getIntrospectionQuery());

    expect(response.body.errors).toBeUndefined();
  });
});
