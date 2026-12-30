import { Field, ID, ObjectType } from '@nestjs/graphql';
import { Subtopic } from './subtopic.model.js';

@ObjectType()
export class Section {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  title!: string;

  @Field(() => [Subtopic])
  subtopics!: Subtopic[];
}
