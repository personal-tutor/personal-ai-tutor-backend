import { estimateListComplexity } from './list-complexity.estimator.js';

describe('estimateListComplexity', () => {
  it('counts a field as 1 plus its children', () => {
    expect(estimateListComplexity({ args: {}, childComplexity: 3 })).toBe(4);
  });

  it('multiplies the children by first', () => {
    expect(
      estimateListComplexity({ args: { first: 20 }, childComplexity: 3 }),
    ).toBe(61);
  });

  it.each([
    [-1000, 4],
    [0, 4],
    [101, 301],
    [1_000_000, 301],
  ])('keeps first: %i inside the page size', (first, expected) => {
    expect(
      estimateListComplexity({ args: { first }, childComplexity: 3 }),
    ).toBe(expected);
  });
});
