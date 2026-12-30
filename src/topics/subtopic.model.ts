import { Field, ID, ObjectType } from '@nestjs/graphql';
import { SubtopicState } from './subtopic-state.enum.js';

@ObjectType()
export class Subtopic {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  title!: string;

  @Field(() => SubtopicState)
  state!: SubtopicState;
}
