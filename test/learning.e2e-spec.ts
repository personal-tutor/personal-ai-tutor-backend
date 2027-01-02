import { Logger } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/config/app.config.js';
import {
  expectNotImplemented,
  expectValidationError,
} from './support/expect-error.js';

const id = '3f8e1c0a-5b7d-4e2a-9c41-0d6f2b9a7e15';

const sourceFields = 'id kind url approved';
const exerciseFields = `
  id
  question
  answer
  hint
  explanation
  docUrl
  options { id text isCorrect }
  shownAs
  version
  isSaved
  isAnswered
  subtopic { id title topic { id name } }
`;
const messageFields = `
  id
  role
  content
  source { ${sourceFields} }
  sourceFragment
  isFromModelKnowledge
  exercise { id }
`;
const subtopicFields = `
  id
  title
  state
  summary
  sources { ${sourceFields} }
  exercises { ${exerciseFields} }
  messages(first: 20) {
    edges { cursor node { ${messageFields} } }
    pageInfo { hasNextPage endCursor }
    totalCount
  }
  generation { step errorCode }
  topic { id name }
`;

describe('learning API', () => {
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

  it('query today returns no exercises and no next subtopic', async () => {
    const response = await send(
      `query { today { exercises { ${exerciseFields} } nextSubtopic { id title topic { id name } } } }`,
    );

    expect(response.body).toEqual({
      data: { today: { exercises: [], nextSubtopic: null } },
    });
  });

  it('query subtopic returns NOT_FOUND', async () => {
    const response = await send(
      `query ($id: ID!) { subtopic(id: $id) { ${subtopicFields} } }`,
      { id },
    );

    expect(response.body.errors[0].extensions.code).toBe('NOT_FOUND');
    expect(JSON.stringify(response.body)).not.toContain('stacktrace');
  });

  const updateExercise = `mutation ($id: ID!, $input: UpdateExerciseInput!) {
    updateExercise(id: $id, version: 1, input: $input) { ${exerciseFields} }
  }`;
  const submitAttempt = `mutation ($id: ID!, $response: AttemptResponse!) {
    submitAttempt(exerciseId: $id, version: 1, response: $response) {
      isCorrect nextDueAt isMistakeOpen version
    }
  }`;
  const askQuestion = `mutation ($id: ID!, $text: String!, $exerciseId: ID) {
    askQuestion(subtopicId: $id, text: $text, exerciseId: $exerciseId) {
      ${messageFields}
    }
  }`;

  const quiz = { selectedOptionIds: [id], isHintUsed: false };
  const card = { rating: 'GOOD' };
  const exercise = {
    question: 'What is a resolver?',
    answer: 'A function that returns the value of a field.',
    hint: 'Think of one field.',
    explanation: 'The server calls it for each requested field.',
    options: [
      { id, text: 'A function', isCorrect: true },
      { text: 'A table', isCorrect: false },
    ],
  };

  it.each([
    `generateSubtopic(id: $id) { ${subtopicFields} }`,
    `saveAnswerToSummary(messageId: $id) { ${subtopicFields} }`,
    `createExerciseFromAnswer(messageId: $id) { ${exerciseFields} }`,
    `regenerateExercise(id: $id, version: 1) { ${exerciseFields} }`,
    `toggleExerciseSaved(id: $id) { ${exerciseFields} }`,
    'deleteExercise(id: $id, version: 1)',
  ])('mutation %s returns NOT_IMPLEMENTED', async (field) => {
    const response = await send(`mutation ($id: ID!) { ${field} }`, { id });

    expectNotImplemented(response.body);
  });

  it.each([
    ['one character', { text: 'a' }],
    ['the longest text', { text: 'a'.repeat(2000) }],
    ['an exercise as context', { text: 'Why?', exerciseId: id }],
  ])(
    'askQuestion with %s returns NOT_IMPLEMENTED',
    async (_case, variables) => {
      const response = await send(askQuestion, { id, ...variables });

      expectNotImplemented(response.body);
    },
  );

  it.each([
    ['an empty text', '', 'text must not be blank'],
    ['a blank text', '  ', 'text must not be blank'],
    [
      'a too long text',
      'a'.repeat(2001),
      'text must be shorter than or equal to 2000 characters',
    ],
  ])(
    'askQuestion with %s returns a validation error',
    async (_case, text, message) => {
      const response = await send(askQuestion, { id, text });

      expectValidationError(response.body, message);
    },
  );

  it.each([
    ['a quiz answer', { quiz }],
    ['a card answer', { card }],
  ])('submitAttempt with %s returns NOT_IMPLEMENTED', async (_case, answer) => {
    const response = await send(submitAttempt, { id, response: answer });

    expectNotImplemented(response.body);
  });

  const oneKey =
    'Exactly one key must be specified for OneOf type "AttemptResponse".';

  it.each([
    ['both quiz and card', { quiz, card }, oneKey],
    ['neither quiz nor card', {}, oneKey],
    ['a null quiz', { quiz: null }, 'Field "quiz" must be non-null.'],
  ])('submitAttempt with %s is refused', async (_case, answer, message) => {
    const response = await send(submitAttempt, { id, response: answer });

    expect(response.body.errors[0].extensions.code).toBe('BAD_USER_INPUT');
    expect(response.body.errors[0].message).toContain(message);
    expect(JSON.stringify(response.body)).not.toContain('stacktrace');
  });

  it.each([
    [
      'no option',
      [],
      'quiz.selectedOptionIds must contain at least 1 elements',
    ],
    [
      'two options',
      [id, id],
      'quiz.selectedOptionIds must contain no more than 1 elements',
    ],
  ])(
    'submitAttempt with %s returns a validation error',
    async (_case, selectedOptionIds, message) => {
      const response = await send(submitAttempt, {
        id,
        response: { quiz: { ...quiz, selectedOptionIds } },
      });

      expectValidationError(response.body, message);
    },
  );

  const option = { text: 'A table', isCorrect: false };
  const correct = { text: 'A function', isCorrect: true };

  it.each([
    ['two options', {}],
    ['no options', { options: [] }],
    [
      'ten options',
      { options: [correct, ...Array.from({ length: 9 }, () => option)] },
    ],
  ])(
    'updateExercise with %s returns NOT_IMPLEMENTED',
    async (_case, fields) => {
      const response = await send(updateExercise, {
        id,
        input: { ...exercise, ...fields },
      });

      expectNotImplemented(response.body);
    },
  );

  const optionRule =
    'options must be empty or have at least 2 items with exactly 1 correct one';

  it.each([
    ['a blank question', { question: ' ' }, 'question must not be blank'],
    [
      'a too long question',
      { question: 'a'.repeat(2001) },
      'question must be shorter than or equal to 2000 characters',
    ],
    ['an empty answer', { answer: '' }, 'answer must not be blank'],
    ['an empty hint', { hint: '' }, 'hint must not be blank'],
    [
      'an empty explanation',
      { explanation: '' },
      'explanation must not be blank',
    ],
    ['one option', { options: [correct] }, optionRule],
    ['no correct option', { options: [option, option] }, optionRule],
    ['two correct options', { options: [correct, correct] }, optionRule],
    [
      'too many options',
      { options: [correct, ...Array.from({ length: 10 }, () => option)] },
      'options must contain no more than 10 elements',
    ],
    [
      'a blank option',
      { options: [correct, { text: ' ', isCorrect: false }] },
      'options.1.text must not be blank',
    ],
  ])(
    'updateExercise with %s returns a validation error',
    async (_case, fields, message) => {
      const response = await send(updateExercise, {
        id,
        input: { ...exercise, ...fields },
      });

      expectValidationError(response.body, message);
    },
  );

  it('does not log an expected error as a server failure', async () => {
    const log = vi.spyOn(Logger.prototype, 'error');

    await send('query { subtopic(id: "1") { id } }');
    await send('mutation { generateSubtopic(id: "1") { id } }');
    await send('mutation { toggleExerciseSaved(id: "1") { id } }');
    await send('mutation { saveAnswerToSummary(messageId: "1") { id } }');

    expect(log).not.toHaveBeenCalled();
    log.mockRestore();
  });
});
