// The limits that keep one request from loading the server.

// The number of fields inside each other. The deepest query of the schema, the
// topic list down to the title of a subtopic, has 6.
export const MAX_QUERY_DEPTH = 8;

// A field costs 1, and `first` of a list multiplies the cost of its fields.
// The topic list with all its fields and `first: 100` costs 3301. The limit
// allows two such lists in one query, the active and the archived topics.
export const MAX_QUERY_COMPLEXITY = 8000;

// The words and signs of a query text, without the variables. graphql compares
// the fields of a query with each other before the limits above apply, and the
// time for that grows with the square of their number. The introspection query
// of GraphiQL has about 300.
export const MAX_QUERY_TOKENS = 2000;

export const MAX_PAGE_SIZE = 100;
