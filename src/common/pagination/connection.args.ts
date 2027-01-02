import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { MAX_PAGE_SIZE } from '../query-limits/query-limits.js';
import { IsCursor } from './is-cursor.decorator.js';

@ArgsType()
export class ConnectionArgs {
  @Field(() => Int, { defaultValue: 20 })
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE_SIZE)
  first: number = 20;

  @Field(() => String, {
    nullable: true,
    description: 'The cursor of the item that the page starts after.',
  })
  @IsOptional()
  @IsCursor()
  after?: string | null;
}
