import { Field, ID, ObjectType } from '@nestjs/graphql';
import { Exercise } from '../exercises/exercise.model.js';
import { Source } from '../topics/source.model.js';
import { MessageRole } from './message-role.enum.js';

@ObjectType()
export class Message {
  @Field(() => ID)
  id!: string;

  @Field(() => MessageRole)
  role!: MessageRole;

  @Field(() => String, { description: 'Markdown.' })
  content!: string;

  @Field(() => Source, {
    nullable: true,
    description:
      'The source that the answer comes from. Empty for a question and for model knowledge.',
  })
  source!: Source | null;

  @Field(() => String, {
    nullable: true,
    description: 'The text used from the source. Empty when `source` is.',
  })
  sourceFragment!: string | null;

  @Field(() => Boolean)
  isFromModelKnowledge!: boolean;

  @Field(() => Exercise, {
    nullable: true,
    description:
      'The exercise that the question is about. Empty when there is none, or after it was deleted or regenerated.',
  })
  exercise!: Exercise | null;
}
