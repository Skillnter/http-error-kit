/**
 * An HTTP response for an error, ready for any framework to send.
 */
export interface ISerializedKitError {
    /**
     * The HTTP status code.
     * @type {number}
     */
    status: number;

    /**
     * Headers to send, such as `WWW-Authenticate`, `Allow` or `Retry-After`.
     * Never `Content-Type`: that is `contentType`.
     * @type {Record<string, string>}
     */
    headers: Record<string, string>;

    /**
     * `application/problem+json` for Problem Details bodies, otherwise
     * `application/json`.
     * @type {"application/json" | "application/problem+json"}
     */
    contentType: "application/json" | "application/problem+json";

    /**
     * The body, to be sent as JSON.
     * @type {unknown}
     */
    body: unknown;
}
