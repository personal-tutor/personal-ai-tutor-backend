import { Field, ID, InputType, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { ArrayMinSize, ValidateNested } from 'class-validator';
import { IsTitle } from './title.decorator.js';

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
      'At least one, in order. An existing subtopic that is left out of the plan is deleted.',
  })
  @ArrayMinSize(1)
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
      'The sources to approve. The other sources of the topic become not approved, none is deleted.',
  })
  approvedSourceIds!: string[];

  @Field(() => [PlanSectionInput], {
    description:
      'The whole plan, in order. An existing section that is left out is deleted.',
  })
  @ValidateNested({ each: true })
  @Type(() => PlanSectionInput)
  sections!: PlanSectionInput[];
}
