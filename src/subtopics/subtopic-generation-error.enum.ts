import { registerEnumType } from '@nestjs/graphql';

export enum SubtopicGenerationError {
  GENERATION_FAILED = 'GENERATION_FAILED',
  MONTHLY_LIMIT_REACHED = 'MONTHLY_LIMIT_REACHED',
}

registerEnumType(SubtopicGenerationError, { name: 'SubtopicGenerationError' });
