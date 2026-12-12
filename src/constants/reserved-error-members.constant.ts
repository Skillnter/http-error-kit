/**
 * Members of a kit error that formatter output and extra arguments never
 * overwrite: the kit's internal state, where `headers` holds the response
 * headers, its `name` (always the class name) and its API. Members inherited from the prototype are protected too
 * (see `applyHttpInputs`); the API is listed as well so it stays protected even
 * if a build tool rewrites the classes.
 * @internal
 */
export const RESERVED_ERROR_MEMBERS: ReadonlySet<PropertyKey> = new Set([
    "rawInputs",
    "instanceFormatter",
    "headers",
    "name",
    "toJSON",
    "toResponse",
    "setHeader",
    "setHeaders",
    "setFormatter",
    "getInputs",
    "constructor",
    "__proto__",
]);
