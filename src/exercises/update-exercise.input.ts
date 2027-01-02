import { Field, ID, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ValidateNested } from 'class-validator';
import { IsRequiredText } from '../common/is-required-text.decorator.js';
import { HasValidOptions } from './has-valid-options.decorator.js';

@InputType()
export class ExerciseOptionInput {
  @Field(() => ID, {
    nullable: true,
    description: 'The ID of an existing option. A new option has none.',
  })
  id?: string | null;

  @Field(() => String, { description: '1 to 500 characters.' })
  @IsRequiredText(500)
  text!: string;

  @Field(() => Boolean)
  isCorrect!: boolean;
}

@InputType()
export class UpdateExerciseInput {
  @Field(() => String, { description: '1 to 2000 characters.' })
  @IsRequiredText(2000)
  question!: string;

  @Field(() => String, { description: '1 to 5000 characters.' })
  @IsRequiredText(5000)
  answer!: string;

  @Field(() => String, { description: '1 to 5000 characters.' })
  @IsRequiredText(5000)
  hint!: string;

  @Field(() => String, { description: '1 to 5000 characters.' })
  @IsRequiredText(5000)
  explanation!: string;

  @Field(() => [ExerciseOptionInput], {
    description:
      'The whole list: empty for a card only, or 2 to 10 options with exactly one correct one.',
  })
  @HasValidOptions()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => ExerciseOptionInput)
  options!: ExerciseOptionInput[];
}
