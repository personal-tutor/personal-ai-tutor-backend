import { UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';
import { GraphQLErrorFilter } from '../common/graphql-error.filter.js';
import { PaginationArgs } from './pagination.args.js';
import { Topic } from './topic.model.js';

function notImplemented(): never {
  throw new GraphQLError('This operation is not implemented yet', {
    extensions: { code: 'NOT_IMPLEMENTED' },
  });
}

// Stubs: they fix the contract for the frontend until topics are stored (#57).
@Resolver(() => Topic)
@UseFilters(GraphQLErrorFilter)
export class TopicsResolver {
  @Query(() => [Topic])
  @UsePipes(ValidationPipe)
  topics(@Args() _page: PaginationArgs): Topic[] {
    return [];
  }

  @Query(() => [Topic])
  @UsePipes(ValidationPipe)
  archivedTopics(@Args() _page: PaginationArgs): Topic[] {
    return [];
  }

  @Query(() => Topic)
  topic(@Args('id', { type: () => ID }) _id: string): Topic {
    throw new GraphQLError('Topic not found', {
      extensions: { code: 'NOT_FOUND' },
    });
  }

  @Mutation(() => Topic)
  archiveTopic(@Args('id', { type: () => ID }) _id: string): Topic {
    return notImplemented();
  }

  @Mutation(() => Topic)
  restoreTopic(@Args('id', { type: () => ID }) _id: string): Topic {
    return notImplemented();
  }

  @Mutation(() => ID, { description: 'Returns the ID of the deleted topic.' })
  deleteTopic(@Args('id', { type: () => ID }) _id: string): string {
    return notImplemented();
  }
}
