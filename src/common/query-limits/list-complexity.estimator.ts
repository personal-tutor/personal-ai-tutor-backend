import type { ComplexityEstimatorArgs } from 'graphql-query-complexity';
import { MAX_PAGE_SIZE } from './query-limits.js';

export function estimateListComplexity({
  args,
  childComplexity,
}: Pick<ComplexityEstimatorArgs, 'args' | 'childComplexity'>): number {
  const first: unknown = args['first'];
  // The validation of the arguments refuses a wrong `first` later. Until then a
  // negative one must not lower the total, and a too large one must not hide
  // that error behind the complexity error.
  const pageSize =
    typeof first === 'number' ? Math.min(Math.max(first, 1), MAX_PAGE_SIZE) : 1;

  return 1 + pageSize * childComplexity;
}
