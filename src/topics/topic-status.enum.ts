import { registerEnumType } from '@nestjs/graphql';

export enum TopicStatus {
  GENERATING = 'GENERATING',
  DRAFT = 'DRAFT',
  APPROVED = 'APPROVED',
  ARCHIVED = 'ARCHIVED',
}

registerEnumType(TopicStatus, { name: 'TopicStatus' });
