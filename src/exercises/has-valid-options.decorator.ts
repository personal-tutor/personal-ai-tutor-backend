import { ValidateBy } from 'class-validator';

function isCorrect(option: unknown): boolean {
  return (
    typeof option === 'object' &&
    option !== null &&
    'isCorrect' in option &&
    option.isCorrect === true
  );
}

// No options make a card. A quiz needs a choice and, for now, one answer.
export function HasValidOptions(): PropertyDecorator {
  return ValidateBy({
    name: 'hasValidOptions',
    validator: {
      validate: (value: unknown) =>
        Array.isArray(value) &&
        (value.length === 0 ||
          (value.length >= 2 && value.filter(isCorrect).length === 1)),
      defaultMessage: () =>
        '$property must be empty or have at least 2 items with exactly 1 correct one',
    },
  });
}
