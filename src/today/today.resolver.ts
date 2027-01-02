import { Query, Resolver } from '@nestjs/graphql';
import { Today } from './today.model.js';

// A stub: it fixes the contract for the frontend until exercises are stored.
@Resolver(() => Today)
export class TodayResolver {
  @Query(() => Today)
  today(): Today {
    return { exercises: [], nextSubtopic: null };
  }
}
