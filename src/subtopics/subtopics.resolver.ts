import { UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import {
  Args,
  ID,
  Mutation,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { GraphQLError } from 'graphql';
import { MessageConnection } from '../chat/message-connection.model.js';
import { GraphQLErrorFilter } from '../common/graphql-error.filter.js';
import { notImplemented } from '../common/not-implemented.js';
import { ConnectionArgs } from '../common/pagination/connection.args.js';
import { emptyConnection } from '../common/pagination/empty-connection.js';
import { Subtopic } from '../topics/subtopic.model.js';

// Stubs: they fix the contract for the frontend until subtopics are stored.
@Resolver(() => Subtopic)
@UseFilters(GraphQLErrorFilter)
export class SubtopicsResolver {
  @Query(() => Subtopic)
  subtopic(@Args('id', { type: () => ID }) _id: string): Subtopic {
    throw new GraphQLError('Subtopic not found', {
      extensions: { code: 'NOT_FOUND' },
    });
  }

  @ResolveField(() => MessageConnection, {
    description: 'The chat, newest messages first.',
  })
  @UsePipes(ValidationPipe)
  messages(@Args() _page: ConnectionArgs): MessageConnection {
    return emptyConnection();
  }

  @Mutation(() => Subtopic)
  generateSubtopic(@Args('id', { type: () => ID }) _id: string): Subtopic {
    return notImplemented();
  }
}
