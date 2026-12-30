import { Module } from '@nestjs/common';
import { TopicsResolver } from './topics.resolver.js';

@Module({ providers: [TopicsResolver] })
export class TopicsModule {}
