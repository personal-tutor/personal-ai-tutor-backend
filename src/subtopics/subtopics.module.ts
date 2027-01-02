import { Module } from '@nestjs/common';
import { SubtopicsResolver } from './subtopics.resolver.js';

@Module({ providers: [SubtopicsResolver] })
export class SubtopicsModule {}
