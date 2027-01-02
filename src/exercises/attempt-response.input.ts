import { Field, ID, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, ValidateNested } from 'class-validator';
import { Rating } from './rating.enum.js';

@InputType()
export class QuizResponse {
  // A list, because questions with several correct options come later (#81).
  @Field(() => [ID], { description: 'The first choice: exactly one ID.' })
  @ArrayMinSize(1)
  @ArrayMaxSize(1)
  selectedOptionIds!: string[];

  @Field(() => Boolean)
  isHintUsed!: boolean;
}

@InputType()
export class CardResponse {
  @Field(() => Rating)
  rating!: Rating;
}

@InputType({ isOneOf: true })
export class AttemptResponse {
  @Field(() => QuizResponse, { nullable: true })
  @ValidateNested()
  @Type(() => QuizResponse)
  quiz?: QuizResponse;

  @Field(() => CardResponse, { nullable: true })
  @ValidateNested()
  @Type(() => CardResponse)
  card?: CardResponse;
}
