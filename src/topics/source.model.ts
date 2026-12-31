import { Field, ID, ObjectType } from '@nestjs/graphql';
import { SourceKind } from './source-kind.enum.js';

@ObjectType()
export class Source {
  @Field(() => ID)
  id!: string;

  @Field(() => SourceKind)
  kind!: SourceKind;

  @Field(() => String, {
    nullable: true,
    description: 'Empty for pasted text.',
  })
  url!: string | null;

  @Field(() => Boolean)
  approved!: boolean;
}
