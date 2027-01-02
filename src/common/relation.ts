// The type of a field that points back to a model that points to this one.
// Without it the decorator metadata reads the other class before it exists,
// and the import cycle fails at startup.
export type Relation<T> = T;
