import { registerEnumType } from '@nestjs/graphql';

export enum TopicGenerationStep {
  SEARCHING_SOURCES = 'SEARCHING_SOURCES',
  DRAFTING_PLAN = 'DRAFTING_PLAN',
}

registerEnumType(TopicGenerationStep, { name: 'TopicGenerationStep' });
