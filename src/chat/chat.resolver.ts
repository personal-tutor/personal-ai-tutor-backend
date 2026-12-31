import { UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import { Args, ID, Mutation, Resolver } from '@nestjs/graphql';
import { GraphQLErrorFilter } from '../common/graphql-error.filter.js';
import { notImplemented } from '../common/not-implemented.js';
import { Exercise } from '../exercises/exercise.model.js';
import { Subtopic } from '../topics/subtopic.model.js';
import { AskQuestionArgs } from './ask-question.args.js';
import { Message } from './message.model.js';

// Stubs: they fix the contract for the frontend until the chat is built.
@Resolver()
@UseFilters(GraphQLErrorFilter)
export class ChatResolver {
  @Mutation(() => Message, { description: 'Returns the whole answer.' })
  @UsePipes(ValidationPipe)
  askQuestion(@Args() _question: AskQuestionArgs): Message {
    return notImplemented();
  }

  @Mutation(() => Subtopic)
  saveAnswerToSummary(
    @Args('messageId', { type: () => ID }) _messageId: string,
  ): Subtopic {
    return notImplemented();
  }

  @Mutation(() => Exercise)
  createExerciseFromAnswer(
    @Args('messageId', { type: () => ID }) _messageId: string,
  ): Exercise {
    return notImplemented();
  }
}
