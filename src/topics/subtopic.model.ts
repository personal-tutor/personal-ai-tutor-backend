import { Field, ID, ObjectType } from '@nestjs/graphql';
import type { Relation } from '../common/relation.js';
import { Exercise } from '../exercises/exercise.model.js';
import { SubtopicGeneration } from '../subtopics/subtopic-generation.model.js';
import { Source } from './source.model.js';
import { SubtopicState } from './subtopic-state.enum.js';
import { Topic } from './topic.model.js';

// `messages` is a field of SubtopicsResolver, because it takes arguments.
@ObjectType()
export class Subtopic {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  title!: string;

  @Field(() => SubtopicState)
  state!: SubtopicState;

  @Field(() => String, {
    nullable: true,
    description: 'Markdown. Empty until generated.',
  })
  summary!: string | null;

  @Field(() => [Source], { description: 'The approved sources of the topic.' })
  sources!: Source[];

  @Field(() => [Exercise])
  exercises!: Exercise[];

  @Field(() => SubtopicGeneration, {
    nullable: true,
    description: 'Empty when nothing runs and nothing failed.',
  })
  generation!: SubtopicGeneration | null;

  @Field(() => Topic)
  topic!: Relation<Topic>;
}
