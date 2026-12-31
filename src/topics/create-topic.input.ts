import { Field, InputType } from '@nestjs/graphql';
import { ArrayMaxSize, IsOptional, IsUrl, MaxLength } from 'class-validator';
import { IsTitle } from './title.decorator.js';

@InputType()
export class CreateTopicInput {
  @Field(() => String, { description: '1 to 200 characters.' })
  @IsTitle()
  name!: string;

  @Field(() => [String], {
    defaultValue: [],
    description: 'At most 10 links with http or https.',
  })
  @ArrayMaxSize(10)
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true },
    { each: true, message: 'each value in links must be an http or https URL' },
  )
  links: string[] = [];

  @Field(() => String, {
    nullable: true,
    description: 'Pasted text of at most 20000 characters.',
  })
  @IsOptional()
  @MaxLength(20000)
  text?: string | null;
}
