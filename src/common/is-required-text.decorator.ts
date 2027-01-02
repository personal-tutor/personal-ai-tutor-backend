import { applyDecorators } from '@nestjs/common';
import { Matches, MaxLength } from 'class-validator';

export function IsRequiredText(maxLength: number): PropertyDecorator {
  return applyDecorators(
    Matches(/\S/, { message: '$property must not be blank' }),
    MaxLength(maxLength),
  );
}
