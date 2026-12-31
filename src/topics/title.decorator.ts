import { IsRequiredText } from '../common/is-required-text.decorator.js';

// The rule for the name of a topic and the titles in its plan.
export function IsTitle(): PropertyDecorator {
  return IsRequiredText(200);
}
