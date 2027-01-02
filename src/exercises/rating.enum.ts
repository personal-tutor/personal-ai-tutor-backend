import { registerEnumType } from '@nestjs/graphql';

export enum Rating {
  AGAIN = 'AGAIN',
  HARD = 'HARD',
  GOOD = 'GOOD',
}

registerEnumType(Rating, { name: 'Rating' });
