/**
 * Options for `serializeKitError()`.
 */
export interface ISerializeKitErrorOptions {
    /**
     * Also turn errors that aren't kit errors into a response: framework 4xx
     * errors keep their status, and everything else becomes a 500 that reveals
     * nothing about the error. When `false` (the default), `serializeKitError()`
     * returns `undefined` for them, so the caller can hand them on.
     * @type {boolean | undefined}
     */
    handleUnknownErrors?: boolean;
}
