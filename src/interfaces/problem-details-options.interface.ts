/**
 * Options for `KitHttpErrorConfig.useProblemDetails()`.
 */
export interface IProblemDetailsOptions {
    /**
     * Keep the 1.x Problem Details shape: the message as `title`, a string
     * `details` as `detail`, and an object `details` as `invalidParams`.
     * Defaults to `false` (RFC 9457: `title` is the status phrase, the message is `detail`).
     */
    legacyProblemDetails?: boolean;
}
