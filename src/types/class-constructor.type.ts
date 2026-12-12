/**
 * Any class, abstract or not, whatever its constructor parameters. Used where
 * only the class's identity or prototype matters, never to construct it.
 * @internal
 */
export type ClassConstructor = abstract new (...args: never[]) => unknown;
