import { registerEnumType } from '@nestjs/graphql';

export enum ShownAs {
  QUIZ = 'QUIZ',
  CARD = 'CARD',
}

registerEnumType(ShownAs, { name: 'ShownAs' });
