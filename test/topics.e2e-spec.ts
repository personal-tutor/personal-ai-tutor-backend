import { type INestApplication, Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { encodeCursor } from '../src/common/pagination/cursor.js';

const topicFields = `
  id
  name
  status
  memoryState
  passedSubtopicCount
  subtopicCount
  sections { id title subtopics { id title state } }
  nextSubtopic { id title state }
`;

const topicId = '3f8e1c0a-5b7d-4e2a-9c41-0d6f2b9a7e15';

describe('topics API', () => {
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

  function send(query: string, variables: Record<string, unknown> = {}) {
    return request(app.getHttpServer())
      .post('/graphql')
      .send({ query, variables });
  }

  const pageFields = 'pageInfo { hasNextPage endCursor } totalCount';
  const emptyPage = {
    edges: [],
    pageInfo: { hasNextPage: false, endCursor: null },
    totalCount: 0,
  };
  const cursor = encodeCursor({
    createdAt: new Date('2026-12-31T10:15:30.000Z'),
    id: topicId,
  });

  it.each(['topics', 'archivedTopics'])(
    'query %s returns an empty connection',
    async (name) => {
      const response = await send(
        `query { ${name} { edges { cursor node { ${topicFields} } } ${pageFields} } }`,
      );

      expect(response.body).toEqual({ data: { [name]: emptyPage } });
    },
  );

  it.each([
    ['topics', 1],
    ['topics', 100],
    ['archivedTopics', 1],
    ['archivedTopics', 100],
  ])('query %s accepts first: %i with a cursor', async (name, first) => {
    const response = await send(
      `query ($after: String) { ${name}(first: ${first}, after: $after) { edges { cursor } ${pageFields} } }`,
      { after: cursor },
    );

    expect(response.body).toEqual({ data: { [name]: emptyPage } });
  });

  describe.each(['topics', 'archivedTopics'])('query %s', (name) => {
    it.each(['first: 0', 'first: 101', 'after: ""', 'after: "broken"'])(
      'returns BAD_REQUEST for %s',
      async (argument) => {
        const response = await send(
          `query { ${name}(${argument}) { totalCount } }`,
        );

        expect(response.body.errors[0].extensions.code).toBe('BAD_REQUEST');
      },
    );

    it.each(['limit: 10', 'offset: 0'])(
      'no longer accepts %s',
      async (argument) => {
        const response = await send(
          `query { ${name}(${argument}) { totalCount } }`,
        );

        expect(response.body.errors[0].extensions.code).toBe(
          'GRAPHQL_VALIDATION_FAILED',
        );
      },
    );
  });

  it('query topic returns NOT_FOUND', async () => {
    const response = await send(
      `query ($id: ID!) { topic(id: $id) { ${topicFields} } }`,
      { id: topicId },
    );

    expect(response.body.errors[0].extensions.code).toBe('NOT_FOUND');
    expect(JSON.stringify(response.body)).not.toContain('stacktrace');
  });

  it.each([
    `archiveTopic(id: $id) { ${topicFields} }`,
    `restoreTopic(id: $id) { ${topicFields} }`,
    'deleteTopic(id: $id)',
  ])('mutation %s returns NOT_IMPLEMENTED', async (field) => {
    const response = await send(`mutation ($id: ID!) { ${field} }`, {
      id: topicId,
    });

    expect(response.body.errors[0].extensions.code).toBe('NOT_IMPLEMENTED');
    expect(JSON.stringify(response.body)).not.toContain('stacktrace');
  });

  it('does not log an expected error as a server failure', async () => {
    const log = vi.spyOn(Logger.prototype, 'error');

    await send('query { topic(id: "1") { id } }');
    await send('mutation { deleteTopic(id: "1") }');

    expect(log).not.toHaveBeenCalled();
    log.mockRestore();
  });
});
