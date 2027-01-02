import { UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import { Args, ID, Int, Mutation, Resolver } from '@nestjs/graphql';
import { GraphQLErrorFilter } from '../common/graphql-error.filter.js';
import { notImplemented } from '../common/not-implemented.js';
import { AttemptResponse } from './attempt-response.input.js';
import { AttemptResult } from './attempt-result.model.js';
import { Exercise } from './exercise.model.js';
import { UpdateExerciseInput } from './update-exercise.input.js';

// Stubs: they fix the contract for the frontend until exercises are stored.
@Resolver(() => Exercise)
@UseFilters(GraphQLErrorFilter)
export class ExercisesResolver {
  @Mutation(() => AttemptResult)
  @UsePipes(ValidationPipe)
  submitAttempt(
    @Args('exerciseId', { type: () => ID }) _exerciseId: string,
    @Args('version', {
      type: () => Int,
      description: 'The version that the client read. An old one is refused.',
    })
    _version: number,
    @Args('response') _response: AttemptResponse,
  ): AttemptResult {
    return notImplemented();
  }

  @Mutation(() => Exercise)
  @UsePipes(ValidationPipe)
  updateExercise(
    @Args('id', { type: () => ID }) _id: string,
    @Args('version', {
      type: () => Int,
      description: 'The version that the client read. An old one is refused.',
    })
    _version: number,
    @Args('input') _input: UpdateExerciseInput,
  ): Exercise {
    return notImplemented();
  }

  @Mutation(() => ID, {
    description: 'Returns the ID of the deleted exercise.',
  })
  deleteExercise(
    @Args('id', { type: () => ID }) _id: string,
    @Args('version', {
      type: () => Int,
      description: 'The version that the client read. An old one is refused.',
    })
    _version: number,
  ): string {
    return notImplemented();
  }

  @Mutation(() => Exercise)
  regenerateExercise(
    @Args('id', { type: () => ID }) _id: string,
    @Args('version', {
      type: () => Int,
      description: 'The version that the client read. An old one is refused.',
    })
    _version: number,
  ): Exercise {
    return notImplemented();
  }

  @Mutation(() => Exercise)
  toggleExerciseSaved(@Args('id', { type: () => ID }) _id: string): Exercise {
    return notImplemented();
  }
}
