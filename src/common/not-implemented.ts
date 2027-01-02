import { GraphQLError } from 'graphql';

export function notImplemented(): never {
  throw new GraphQLError('This operation is not implemented yet', {
    extensions: { code: 'NOT_IMPLEMENTED' },
  });
}
