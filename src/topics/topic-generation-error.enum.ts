import { registerEnumType } from '@nestjs/graphql';

export enum TopicGenerationError {
  SEARCH_FAILED = 'SEARCH_FAILED',
  GENERATION_FAILED = 'GENERATION_FAILED',
  MONTHLY_LIMIT_REACHED = 'MONTHLY_LIMIT_REACHED',
}

registerEnumType(TopicGenerationError, { name: 'TopicGenerationError' });
