import { registerEnumType } from '@nestjs/graphql';

export enum SourceKind {
  OFFICIAL_DOC = 'OFFICIAL_DOC',
  LINK = 'LINK',
  TEXT = 'TEXT',
}

registerEnumType(SourceKind, { name: 'SourceKind' });
