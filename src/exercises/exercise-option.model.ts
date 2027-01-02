import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class ExerciseOption {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  text!: string;

  @Field(() => Boolean)
  isCorrect!: boolean;
}
