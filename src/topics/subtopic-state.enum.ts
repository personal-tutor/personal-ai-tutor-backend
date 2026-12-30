import { registerEnumType } from '@nestjs/graphql';

export enum SubtopicState {
  NOT_STARTED = 'NOT_STARTED',
  GENERATING = 'GENERATING',
  READY = 'READY',
  PASSED = 'PASSED',
  FADING = 'FADING',
}

registerEnumType(SubtopicState, { name: 'SubtopicState' });
