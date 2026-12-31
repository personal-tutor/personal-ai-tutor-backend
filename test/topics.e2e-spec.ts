import { Logger } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { encodeCursor } from '../src/common/pagination/cursor.js';
import { configureApp } from '../src/config/app.config.js';

const topicFields = `
  id
  name
  status
  planVersion
  sources { id kind url approved }
  generation { step errorCode }
  memoryState
  passedSubtopicCount
  subtopicCount
  sections { id title subtopics { id title state } }
  nextSubtopic { id title state }
`;

const topicId = '3f8e1c0a-5b7d-4e2a-9c41-0d6f2b9a7e15';

function repeat<Item>(length: number, item: Item): Item[] {
  return Array.from({ length }, () => item);
}

function expectNotImplemented(body: {
  errors: { extensions: { code: string } }[];
}) {
  expect(body.errors[0]?.extensions.code).toBe('NOT_IMPLEMENTED');
  expect(JSON.stringify(body)).not.toContain('stacktrace');
}

function expectValidationError(
  body: {
    errors: {
      extensions: { code: string; originalError: { message: string[] } };
    }[];
  },
  message: string,
) {
  expect(body.errors[0]?.extensions.code).toBe('BAD_REQUEST');
  expect(body.errors[0]?.extensions.originalError.message).toContain(message);
  expect(JSON.stringify(body)).not.toContain('stacktrace');
}

describe('topics API', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>();
    configureApp(app);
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

  const createTopic = `mutation ($input: CreateTopicInput!) {
    createTopic(input: $input) { ${topicFields} }
  }`;
  const updatePlan = `mutation ($id: ID!, $input: UpdatePlanInput!) {
    updatePlan(id: $id, input: $input) { ${topicFields} }
  }`;

  const link = 'https://docs.nestjs.com/graphql/quick-start';
  const plan = {
    planVersion: 1,
    approvedSourceIds: [topicId],
    sections: [
      {
        id: topicId,
        title: 'Basics',
        subtopics: [{ id: topicId, title: 'Schema' }, { title: 'Resolvers' }],
      },
      { title: 'Errors', subtopics: [{ title: 'Error codes' }] },
    ],
  };

  function planWithSection(section: Record<string, unknown>) {
    return { ...plan, sections: [plan.sections[0], section] };
  }

  it.each([
    ['only a name', { name: 'GraphQL' }],
    ['no links and no text', { name: 'GraphQL', links: [], text: null }],
    [
      'the longest values',
      {
        name: 'a'.repeat(200),
        links: Array.from({ length: 10 }, () => link),
        text: 'a'.repeat(20000),
      },
    ],
    ['an http link', { name: 'a', links: ['http://example.com'] }],
  ])('createTopic with %s returns NOT_IMPLEMENTED', async (_case, input) => {
    const response = await send(createTopic, { input });

    expectNotImplemented(response.body);
  });

  const badLink = 'each value in links must be an http or https URL';

  it.each([
    ['an empty name', { name: '' }, 'name must not be blank'],
    ['a blank name', { name: '   ' }, 'name must not be blank'],
    [
      'a too long name',
      { name: 'a'.repeat(201) },
      'name must be shorter than or equal to 200 characters',
    ],
    ['a link without a protocol', { links: ['example.com'] }, badLink],
    ['an ftp link', { links: ['ftp://example.com'] }, badLink],
    ['a link that is not a URL', { links: [link, 'broken'] }, badLink],
    [
      'too many links',
      { links: Array.from({ length: 11 }, () => link) },
      'links must contain no more than 10 elements',
    ],
    [
      'a too long text',
      { text: 'a'.repeat(20001) },
      'text must be shorter than or equal to 20000 characters',
    ],
  ])(
    'createTopic with %s returns a validation error',
    async (_case, fields, message) => {
      const response = await send(createTopic, {
        input: { name: 'GraphQL', ...fields },
      });

      expectValidationError(response.body, message);
    },
  );

  it('updatePlan with a valid plan returns NOT_IMPLEMENTED', async () => {
    const response = await send(updatePlan, { id: topicId, input: plan });

    expectNotImplemented(response.body);
  });

  it.each([
    [
      'a section with no subtopics',
      { title: 'Errors', subtopics: [] },
      'sections.1.subtopics must contain at least 1 elements',
    ],
    [
      'a blank section title',
      { title: ' ', subtopics: [{ title: 'Error codes' }] },
      'sections.1.title must not be blank',
    ],
    [
      'a too long section title',
      { title: 'a'.repeat(201), subtopics: [{ title: 'Error codes' }] },
      'sections.1.title must be shorter than or equal to 200 characters',
    ],
    [
      'a blank subtopic title',
      { title: 'Errors', subtopics: [{ title: '' }] },
      'sections.1.subtopics.0.title must not be blank',
    ],
    [
      'a too long subtopic title',
      { title: 'Errors', subtopics: [{ title: 'a'.repeat(201) }] },
      'sections.1.subtopics.0.title must be shorter than or equal to 200 characters',
    ],
  ])(
    'updatePlan with %s returns a validation error',
    async (_case, section, message) => {
      const response = await send(updatePlan, {
        id: topicId,
        input: planWithSection(section),
      });

      expectValidationError(response.body, message);
    },
  );

  const subtopic = { title: 'Error codes' };
  const section = { title: 'Errors', subtopics: [subtopic] };

  it('updatePlan with the largest plan returns NOT_IMPLEMENTED', async () => {
    // Four bytes for each character: the biggest request that is still valid.
    const title = '😀'.repeat(200);
    const largest = { id: topicId, title };

    const response = await send(updatePlan, {
      id: topicId,
      input: {
        planVersion: 1,
        approvedSourceIds: repeat(50, topicId),
        sections: repeat(30, { ...largest, subtopics: repeat(30, largest) }),
      },
    });

    expectNotImplemented(response.body);
  });

  it.each([
    [
      'no sections',
      { sections: [] },
      'sections must contain at least 1 elements',
    ],
    [
      'too many sections',
      { sections: repeat(31, section) },
      'sections must contain no more than 30 elements',
    ],
    [
      'too many subtopics in a section',
      { sections: [{ title: 'Errors', subtopics: repeat(31, subtopic) }] },
      'sections.0.subtopics must contain no more than 30 elements',
    ],
    [
      'too many approved sources',
      { approvedSourceIds: repeat(51, topicId) },
      'approvedSourceIds must contain no more than 50 elements',
    ],
  ])(
    'updatePlan with %s returns a validation error',
    async (_case, fields, message) => {
      const response = await send(updatePlan, {
        id: topicId,
        input: { ...plan, ...fields },
      });

      expectValidationError(response.body, message);
    },
  );

  it.each([
    `approvePlan(id: $id, planVersion: 1) { ${topicFields} }`,
    `retryTopicGeneration(id: $id) { ${topicFields} }`,
  ])('mutation %s returns NOT_IMPLEMENTED', async (field) => {
    const response = await send(`mutation ($id: ID!) { ${field} }`, {
      id: topicId,
    });

    expectNotImplemented(response.body);
  });

  it('does not log an expected error as a server failure', async () => {
    const log = vi.spyOn(Logger.prototype, 'error');

    await send('query { topic(id: "1") { id } }');
    await send('mutation { deleteTopic(id: "1") }');

    expect(log).not.toHaveBeenCalled();
    log.mockRestore();
  });
});
