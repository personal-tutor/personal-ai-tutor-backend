import { Field, ObjectType } from '@nestjs/graphql';
import { Exercise } from '../exercises/exercise.model.js';
import { Subtopic } from '../topics/subtopic.model.js';

@ObjectType()
export class Today {
  @Field(() => [Exercise], { description: 'At most 10 exercises to repeat.' })
  exercises!: Exercise[];

  @Field(() => Subtopic, {
    nullable: true,
    description: 'Empty when there is no subtopic to study.',
  })
  nextSubtopic!: Subtopic | null;
}
