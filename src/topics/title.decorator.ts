import { applyDecorators } from '@nestjs/common';
import { Matches, MaxLength } from 'class-validator';

// The rule for the name of a topic and the titles in its plan.
export function IsTitle(): PropertyDecorator {
  return applyDecorators(
    Matches(/\S/, { message: '$property must not be blank' }),
    MaxLength(200),
  );
}
