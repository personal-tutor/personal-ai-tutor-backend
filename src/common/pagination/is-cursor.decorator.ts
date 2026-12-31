import { ValidateBy, type ValidationOptions } from 'class-validator';
import { decodeCursor } from './cursor.js';

export function IsCursor(options?: ValidationOptions): PropertyDecorator {
  return ValidateBy(
    {
      name: 'isCursor',
      validator: {
        validate: (value: unknown) =>
          typeof value === 'string' && decodeCursor(value) !== null,
        defaultMessage: () => '$property must be a cursor of this list',
      },
    },
    options,
  );
}
