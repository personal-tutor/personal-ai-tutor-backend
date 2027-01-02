import { Field, GraphQLISODateTime, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class AttemptResult {
  @Field(() => Boolean)
  isCorrect!: boolean;

  @Field(() => GraphQLISODateTime)
  nextDueAt!: Date;

  @Field(() => Boolean)
  isMistakeOpen!: boolean;

  @Field(() => Int, { description: 'The new version of the exercise.' })
  version!: number;
}
