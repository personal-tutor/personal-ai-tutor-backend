import { UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import { Args, ID, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';
import { GraphQLErrorFilter } from '../common/graphql-error.filter.js';
import { ConnectionArgs } from '../common/pagination/connection.args.js';
import { CreateTopicInput } from './create-topic.input.js';
import { TopicConnection } from './topic-connection.model.js';
import { Topic } from './topic.model.js';
import { UpdatePlanInput } from './update-plan.input.js';

function notImplemented(): never {
  throw new GraphQLError('This operation is not implemented yet', {
    extensions: { code: 'NOT_IMPLEMENTED' },
  });
}

function emptyConnection(): TopicConnection {
  return {
    edges: [],
    pageInfo: { hasNextPage: false, endCursor: null },
    totalCount: 0,
  };
}

// Stubs: they fix the contract for the frontend until topics are stored (#57).
@Resolver(() => Topic)
@UseFilters(GraphQLErrorFilter)
export class TopicsResolver {
  @Query(() => TopicConnection, { description: 'Newest topics first.' })
  @UsePipes(ValidationPipe)
  topics(@Args() _page: ConnectionArgs): TopicConnection {
    return emptyConnection();
  }

  @Query(() => TopicConnection, { description: 'Newest topics first.' })
  @UsePipes(ValidationPipe)
  archivedTopics(@Args() _page: ConnectionArgs): TopicConnection {
    return emptyConnection();
  }

  @Query(() => Topic)
  topic(@Args('id', { type: () => ID }) _id: string): Topic {
    throw new GraphQLError('Topic not found', {
      extensions: { code: 'NOT_FOUND' },
    });
  }

  @Mutation(() => Topic)
  @UsePipes(ValidationPipe)
  createTopic(@Args('input') _input: CreateTopicInput): Topic {
    return notImplemented();
  }

  @Mutation(() => Topic)
  @UsePipes(ValidationPipe)
  updatePlan(
    @Args('id', { type: () => ID }) _id: string,
    @Args('input') _input: UpdatePlanInput,
  ): Topic {
    return notImplemented();
  }

  @Mutation(() => Topic)
  approvePlan(
    @Args('id', { type: () => ID }) _id: string,
    @Args('planVersion', {
      type: () => Int,
      description:
        'The planVersion that the client read. An old one is refused.',
    })
    _planVersion: number,
  ): Topic {
    return notImplemented();
  }

  @Mutation(() => Topic)
  retryTopicGeneration(@Args('id', { type: () => ID }) _id: string): Topic {
    return notImplemented();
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
