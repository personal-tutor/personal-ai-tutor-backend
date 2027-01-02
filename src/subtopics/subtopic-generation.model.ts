import { Field, ObjectType } from '@nestjs/graphql';
import { SubtopicGenerationError } from './subtopic-generation-error.enum.js';
import { SubtopicGenerationStep } from './subtopic-generation-step.enum.js';

@ObjectType()
export class SubtopicGeneration {
  @Field(() => SubtopicGenerationStep, {
    nullable: true,
    description: 'Empty when nothing runs.',
  })
  step!: SubtopicGenerationStep | null;

  @Field(() => SubtopicGenerationError, {
    nullable: true,
    description: 'Empty when nothing failed.',
  })
  errorCode!: SubtopicGenerationError | null;
}
