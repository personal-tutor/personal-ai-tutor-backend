import { type INestApplication, Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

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

  it.each(['topics', 'archivedTopics'])(
    'query %s returns an empty list',
    async (name) => {
      const response = await send(`query { ${name} { ${topicFields} } }`);

      expect(response.body).toEqual({ data: { [name]: [] } });
    },
  );

  it.each(['topics', 'archivedTopics'])(
    'query %s accepts a page',
    async (name) => {
      const response = await send(
        `query { ${name}(limit: 100, offset: 40) { id } }`,
      );

      expect(response.body).toEqual({ data: { [name]: [] } });
    },
  );

  it.each([
    'topics(limit: 0)',
    'topics(limit: 101)',
    'topics(offset: -1)',
    'archivedTopics(limit: 101)',
  ])('query %s returns BAD_REQUEST', async (field) => {
    const response = await send(`query { ${field} { id } }`);

    expect(response.body.errors[0].extensions.code).toBe('BAD_REQUEST');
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
