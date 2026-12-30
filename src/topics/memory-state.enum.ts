import { registerEnumType } from '@nestjs/graphql';

export enum MemoryState {
  LEARNED = 'LEARNED',
  FADING = 'FADING',
  GAP = 'GAP',
}

registerEnumType(MemoryState, { name: 'MemoryState' });
