/**
 * Any class, abstract or not, whatever its constructor parameters. Used where
 * only the class's identity or prototype matters, never to construct it.
 * @internal
 */
// `args` only names the parameters in this type; the syntax requires a name
// eslint-disable-next-line no-unused-vars
export type ClassConstructor = abstract new (...args: never[]) => unknown;
