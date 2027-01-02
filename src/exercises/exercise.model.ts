import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import type { Relation } from '../common/relation.js';
import { Subtopic } from '../topics/subtopic.model.js';
import { ExerciseOption } from './exercise-option.model.js';
import { ShownAs } from './shown-as.enum.js';

@ObjectType()
export class Exercise {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  question!: string;

  @Field(() => String)
  answer!: string;

  @Field(() => String)
  hint!: string;

  @Field(() => String)
  explanation!: string;

  @Field(() => String, {
    nullable: true,
    description: 'Empty when there is no documentation link.',
  })
  docUrl!: string | null;

  @Field(() => [ExerciseOption], {
    description: 'Empty for an exercise that is a card only.',
  })
  options!: ExerciseOption[];

  @Field(() => ShownAs)
  shownAs!: ShownAs;

  @Field(() => Int, {
    description: 'Grows with each edit, regeneration and saved attempt.',
  })
  version!: number;

  @Field(() => Boolean)
  isSaved!: boolean;

  @Field(() => Boolean, {
    description: 'It has an attempt since it was made or last regenerated.',
  })
  isAnswered!: boolean;

  @Field(() => Subtopic)
  subtopic!: Relation<Subtopic>;
}
