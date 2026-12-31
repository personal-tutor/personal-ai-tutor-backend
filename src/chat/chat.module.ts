import { Module } from '@nestjs/common';
import { ChatResolver } from './chat.resolver.js';

@Module({ providers: [ChatResolver] })
export class ChatModule {}
