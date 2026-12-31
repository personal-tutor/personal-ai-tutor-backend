import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { IsCursor } from './is-cursor.decorator.js';

@ArgsType()
export class ConnectionArgs {
  @Field(() => Int, { defaultValue: 20 })
  @IsInt()
  @Min(1)
  @Max(100)
  first: number = 20;

  @Field(() => String, {
    nullable: true,
    description: 'The cursor of the item that the page starts after.',
  })
  @IsOptional()
  @IsCursor()
  after?: string | null;
}
