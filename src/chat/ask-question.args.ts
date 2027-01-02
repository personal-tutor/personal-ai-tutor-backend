import { ArgsType, Field, ID } from '@nestjs/graphql';
import { IsRequiredText } from '../common/is-required-text.decorator.js';

@ArgsType()
export class AskQuestionArgs {
  @Field(() => ID)
  subtopicId!: string;

  // A question is sent to a paid model.
  @Field(() => String, { description: '1 to 2000 characters.' })
  @IsRequiredText(2000)
  text!: string;

  @Field(() => ID, {
    nullable: true,
    description: 'An exercise of this subtopic to talk about.',
  })
  exerciseId?: string | null;
}
