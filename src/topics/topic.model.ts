import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { MemoryState } from './memory-state.enum.js';
import { Section } from './section.model.js';
import { Subtopic } from './subtopic.model.js';
import { TopicStatus } from './topic-status.enum.js';

@ObjectType()
export class Topic {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  name!: string;

  @Field(() => TopicStatus)
  status!: TopicStatus;

  @Field(() => MemoryState, {
    nullable: true,
    description: 'Empty until the topic has something to remember.',
  })
  memoryState!: MemoryState | null;

  @Field(() => Int)
  passedSubtopicCount!: number;

  @Field(() => Int)
  subtopicCount!: number;

  @Field(() => [Section])
  sections!: Section[];

  @Field(() => Subtopic, {
    nullable: true,
    description: 'Empty when there is no subtopic left to study.',
  })
  nextSubtopic!: Subtopic | null;
}
