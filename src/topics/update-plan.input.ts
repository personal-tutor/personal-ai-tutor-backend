import { Field, ID, InputType, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, ValidateNested } from 'class-validator';
import { IsTitle } from './title.decorator.js';

// A plan is stored and later generated from, which costs money.
const MAX_SECTIONS = 30;
const MAX_SUBTOPICS_PER_SECTION = 30;
const MAX_APPROVED_SOURCES = 50;

@InputType()
export class PlanSubtopicInput {
  @Field(() => ID, {
    nullable: true,
    description:
      'The ID of an existing subtopic. A new subtopic has none and is saved as not started.',
  })
  id?: string | null;

  @Field(() => String, { description: '1 to 200 characters.' })
  @IsTitle()
  title!: string;
}

@InputType()
export class PlanSectionInput {
  @Field(() => ID, {
    nullable: true,
    description: 'The ID of an existing section. A new section has none.',
  })
  id?: string | null;

  @Field(() => String, { description: '1 to 200 characters.' })
  @IsTitle()
  title!: string;

  @Field(() => [PlanSubtopicInput], {
    description:
      'From 1 to 30, in order. An existing subtopic that is left out of the plan is deleted.',
  })
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_SUBTOPICS_PER_SECTION)
  @ValidateNested({ each: true })
  @Type(() => PlanSubtopicInput)
  subtopics!: PlanSubtopicInput[];
}

@InputType()
export class UpdatePlanInput {
  @Field(() => Int, {
    description: 'The planVersion that the client read. An old one is refused.',
  })
  planVersion!: number;

  @Field(() => [ID], {
    description:
      'The sources to approve, at most 50. The other sources of the topic become not approved, none is deleted.',
  })
  @ArrayMaxSize(MAX_APPROVED_SOURCES)
  approvedSourceIds!: string[];

  @Field(() => [PlanSectionInput], {
    description:
      'The whole plan: from 1 to 30 sections, in order. An existing section that is left out is deleted.',
  })
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_SECTIONS)
  @ValidateNested({ each: true })
  @Type(() => PlanSectionInput)
  sections!: PlanSectionInput[];
}
