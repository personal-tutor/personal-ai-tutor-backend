import { readFile } from 'node:fs/promises';
import type { INestApplication } from '@nestjs/common';
import { GraphQLSchemaHost } from '@nestjs/graphql';
import { Test } from '@nestjs/testing';
import {
  buildSchema,
  getIntrospectionQuery,
  lexicographicSortSchema,
  printSchema,
} from 'graphql';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('GraphQL API', () => {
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

  it('returns an error without a stack trace for an unknown field', async () => {
    const response = await request(app.getHttpServer())
      .post('/graphql')
      .send({ query: 'query { missing }' });

    expect(response.body.errors[0].extensions.code).toBe(
      'GRAPHQL_VALIDATION_FAILED',
    );
    expect(JSON.stringify(response.body)).not.toContain('stacktrace');
  });

  it('refuses a query with too many tokens before it is validated', async () => {
    const response = await request(app.getHttpServer())
      .post('/graphql')
      .send({ query: `query { ${'health { status } '.repeat(1000)} }` });

    expect(response.body.errors[0].extensions.code).toBe(
      'GRAPHQL_PARSE_FAILED',
    );
  });

  it('accepts the introspection query of the development tools', async () => {
    const response = await request(app.getHttpServer())
      .post('/graphql')
      .send({ query: getIntrospectionQuery() });

    expect(response.body.errors).toBeUndefined();
  });

  it('has a committed schema.gql that matches the code', async () => {
    const committed = await readFile('schema.gql', 'utf8');
    const { schema } = app.get(GraphQLSchemaHost);

    expect(printSchema(lexicographicSortSchema(schema))).toBe(
      printSchema(lexicographicSortSchema(buildSchema(committed))),
    );
  });
});
