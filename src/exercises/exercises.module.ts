import { Module } from '@nestjs/common';
import { ExercisesResolver } from './exercises.resolver.js';

@Module({ providers: [ExercisesResolver] })
export class ExercisesModule {}
