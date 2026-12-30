import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { type Environment, validateEnvironment } from './config/environment.js';
import { createGraphqlOptions } from './config/graphql.config.js';
import { HealthModule } from './health/health.module.js';
import { TopicsModule } from './topics/topics.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Environment, true>) =>
        createGraphqlOptions(config.get('NODE_ENV', { infer: true })),
    }),
    HealthModule,
    TopicsModule,
  ],
})
export class AppModule {}
