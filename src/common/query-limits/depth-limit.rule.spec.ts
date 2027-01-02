import { buildSchema, parse, validate } from 'graphql';
import { createDepthLimitRule } from './depth-limit.rule.js';

const schema = buildSchema(`
  type Node { id: ID child: Node }
  type Query { node: Node }
`);

function errorsFor(query: string): string[] {
  return validate(schema, parse(query), [createDepthLimitRule(3)]).map(
    (error) => error.message,
  );
}

const tooDeep = 'The query is 4 levels deep. The limit is 3.';

describe('createDepthLimitRule', () => {
  it('accepts a query at the limit', () => {
    expect(errorsFor('{ node { child { id } } }')).toEqual([]);
  });

  it.each([
    ['fields', '{ node { child { child { id } } } }'],
    [
      'an inline fragment',
      '{ node { ... on Node { child { child { id } } } } }',
    ],
    [
      'a named fragment',
      '{ node { ...A } } fragment A on Node { child { child { id } } }',
    ],
    ['a second field', '{ a: node { id } b: node { child { child { id } } } }'],
  ])('refuses a query that is too deep through %s', (_case, query) => {
    expect(errorsFor(query)).toEqual([tooDeep]);
  });

  it('does not count an inline fragment as a level', () => {
    expect(errorsFor('{ node { ... on Node { child { id } } } }')).toEqual([]);
  });

  it('ends on fragments that use each other', () => {
    const query = `{ node { ...A } }
      fragment A on Node { child { ...B } }
      fragment B on Node { ...A }`;

    expect(errorsFor(query)).toEqual([]);
  });

  it('reads every fragment only once', () => {
    // Without a memory of the fragments this needs 2^40 steps.
    const fragments = Array.from(
      { length: 40 },
      (_value, index) =>
        `fragment F${index} on Node { ...F${index + 1} ...F${index + 1} }`,
    ).join(' ');

    expect(
      errorsFor(`{ node { ...F0 } } ${fragments} fragment F40 on Node { id }`),
    ).toEqual([]);
  });

  it('leaves introspection to the rule of graphql', () => {
    const query = `{ __schema { types { fields { type { ofType { name } } } } } }`;

    expect(errorsFor(query)).toEqual([]);
  });
});
