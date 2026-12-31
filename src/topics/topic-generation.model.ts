import { Field, ObjectType } from '@nestjs/graphql';
import { TopicGenerationError } from './topic-generation-error.enum.js';
import { TopicGenerationStep } from './topic-generation-step.enum.js';

@ObjectType()
export class TopicGeneration {
  @Field(() => TopicGenerationStep, {
    nullable: true,
    description: 'Empty when nothing runs.',
  })
  step!: TopicGenerationStep | null;

  @Field(() => TopicGenerationError, {
    nullable: true,
    description: 'Empty when nothing failed.',
  })
  errorCode!: TopicGenerationError | null;
}
