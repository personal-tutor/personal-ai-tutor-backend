import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import type { Relation } from '../common/relation.js';
import { MemoryState } from './memory-state.enum.js';
import { Section } from './section.model.js';
import { Source } from './source.model.js';
import { Subtopic } from './subtopic.model.js';
import { TopicGeneration } from './topic-generation.model.js';
import { TopicStatus } from './topic-status.enum.js';

@ObjectType()
export class Topic {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  name!: string;

  @Field(() => TopicStatus)
  status!: TopicStatus;

  @Field(() => Int, {
    description: 'Grows with each change of the plan or its sources.',
  })
  planVersion!: number;

  @Field(() => [Source])
  sources!: Source[];

  @Field(() => TopicGeneration, {
    nullable: true,
    description: 'Empty when nothing runs and nothing failed.',
  })
  generation!: TopicGeneration | null;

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
  nextSubtopic!: Relation<Subtopic> | null;
}
