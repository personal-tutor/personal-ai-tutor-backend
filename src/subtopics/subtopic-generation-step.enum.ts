import { registerEnumType } from '@nestjs/graphql';

export enum SubtopicGenerationStep {
  GENERATING_CONTENT = 'GENERATING_CONTENT',
  CHECKING_CONTENT = 'CHECKING_CONTENT',
}

registerEnumType(SubtopicGenerationStep, { name: 'SubtopicGenerationStep' });
