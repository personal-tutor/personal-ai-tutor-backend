import {
  GraphQLError,
  Kind,
  type SelectionNode,
  type SelectionSetNode,
  type ValidationRule,
} from 'graphql';

// The rule `MaxIntrospectionDepthRule` of graphql limits these. GraphiQL needs
// a deeper query than the API does.
const INTROSPECTION_FIELDS = new Set(['__schema', '__type']);

export function createDepthLimitRule(maxDepth: number): ValidationRule {
  return (context) => {
    const fragmentDepths = new Map<string, number>();

    function depthOf(selectionSet: SelectionSetNode | undefined): number {
      let depth = 0;
      for (const selection of selectionSet?.selections ?? []) {
        depth = Math.max(depth, depthOfSelection(selection));
      }
      return depth;
    }

    function depthOfSelection(selection: SelectionNode): number {
      if (selection.kind === Kind.FRAGMENT_SPREAD) {
        return depthOfFragment(selection.name.value);
      }
      if (selection.kind === Kind.INLINE_FRAGMENT) {
        return depthOf(selection.selectionSet);
      }
      return INTROSPECTION_FIELDS.has(selection.name.value)
        ? 0
        : 1 + depthOf(selection.selectionSet);
    }

    function depthOfFragment(name: string): number {
      const known = fragmentDepths.get(name);
      if (known !== undefined) {
        return known;
      }

      // Fragments that use each other end here. graphql reports the cycle.
      fragmentDepths.set(name, 0);
      const depth = depthOf(context.getFragment(name)?.selectionSet);
      fragmentDepths.set(name, depth);
      return depth;
    }

    return {
      OperationDefinition(operation) {
        const depth = depthOf(operation.selectionSet);
        if (depth > maxDepth) {
          context.reportError(
            new GraphQLError(
              `The query is ${depth} levels deep. The limit is ${maxDepth}.`,
              { nodes: operation },
            ),
          );
        }
      },
    };
  };
}
