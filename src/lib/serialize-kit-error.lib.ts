import {
    INTERNAL_SERVER_ERROR,
    getStatusDescription,
} from "http-response-status-code";
import { KitHttpError, isKitError } from "../http.error";
import { ISerializeKitErrorOptions } from "../interfaces/serialize-kit-error-options.interface";
import { ISerializedKitError } from "../interfaces/serialized-kit-error.interface";
import { ISerializableError } from "../interfaces/serializable-error.interface";
import { isProblemDetailsBody } from "../utils/fetch-response.util";
import {
    isClientStatusCode,
    isStatusCode,
    stringHeaders,
} from "../utils/serialize.util";

/**
 * Builds the response for a kit error. The status is the error's `statusCode`,
 * or the one it was created with if `statusCode` was changed to something that
 * isn't a status code, or 500.
 * @param {ISerializableError} error - The kit error.
 * @param {Record<string, string>} [extraHeaders] - Headers to send unless the
 * error sets the same ones.
 * @returns {ISerializedKitError} The response.
 */
const fromKitError = (
    error: ISerializableError,
    extraHeaders: Record<string, string> = {}
): ISerializedKitError => {
    const inputStatus =
        typeof error.getInputs === "function"
            ? error.getInputs().statusCode
            : undefined;
    const status = isStatusCode(error.statusCode)
        ? error.statusCode
        : isStatusCode(inputStatus)
          ? inputStatus
          : INTERNAL_SERVER_ERROR;
    const body = error.toJSON();
    return {
        status,
        headers: { ...extraHeaders, ...stringHeaders(error.headers) },
        contentType: isProblemDetailsBody(body)
            ? "application/problem+json"
            : "application/json",
        body,
    };
};

/**
 * The masked 500 sent for a thrown value that is neither a kit error nor a
 * client error. Nothing from the thrown value reaches the client.
 * @returns {ISerializedKitError} The response.
 */
const internalServerError = (): ISerializedKitError =>
    fromKitError(
        new KitHttpError(
            INTERNAL_SERVER_ERROR,
            String(getStatusDescription(INTERNAL_SERVER_ERROR))
        )
    );

/**
 * Builds the response for a thrown value that isn't a kit error: an `Error`
 * with a 4xx `status` or `statusCode` keeps it, anything else is the masked 500.
 * @param {unknown} error - The thrown value.
 * @returns {ISerializedKitError} The response.
 */
const fromUnknownError = (error: unknown): ISerializedKitError => {
    if (error instanceof Error) {
        const { status, statusCode, expose, headers } = error as Error & {
            status?: unknown;
            statusCode?: unknown;
            expose?: unknown;
            headers?: unknown;
        };
        const clientStatus = isClientStatusCode(status)
            ? status
            : isClientStatusCode(statusCode)
              ? statusCode
              : undefined;
        if (clientStatus !== undefined) {
            const exposed =
                expose === true &&
                typeof error.message === "string" &&
                error.message !== "";
            const message = exposed
                ? error.message
                : (getStatusDescription(clientStatus) ?? "Client Error");
            return fromKitError(
                new KitHttpError(clientStatus, message),
                stringHeaders(headers)
            );
        }
    }
    return internalServerError();
};

/**
 * Turns a thrown value into the response a server should send, so every adapter
 * answers the same way.
 *
 * - **Kit errors** (from any build or copy of http-error-kit): their status code,
 *   `toJSON()` body and headers.
 * - **Anything else**, only with `handleUnknownErrors: true`:
 *   - an `Error` with a 4xx `status` or `statusCode`, as frameworks and body
 *     parsers throw for bad JSON or a body that is too large, keeps its status.
 *     Its message is used only if the error is marked `expose: true` (the
 *     http-errors convention); otherwise the status phrase is.
 *   - everything else, including thrown strings, objects and `null`, becomes a
 *     500 with the status phrase. Its message never reaches the client.
 *
 * Bodies follow the configured formatter, so with Problem Details on, every
 * response, the 500 included, is Problem Details.
 *
 * @param {unknown} error - The thrown value.
 * @param {ISerializeKitErrorOptions} options - `handleUnknownErrors: true`.
 * @returns {ISerializedKitError} The response. Always defined with
 * `handleUnknownErrors: true`.
 *
 * @example
 * ```typescript
 * app.use((err, req, res, next) => {
 *     const out = serializeKitError(err, { handleUnknownErrors: true });
 *     res.status(out.status)
 *         .set(out.headers)
 *         .type(out.contentType)
 *         .send(JSON.stringify(out.body));
 * });
 * ```
 */
export function serializeKitError(
    error: unknown,
    options: ISerializeKitErrorOptions & { handleUnknownErrors: true }
): ISerializedKitError;

/**
 * Turns a kit error into the response a server should send. Errors that aren't
 * kit errors give `undefined` unless `handleUnknownErrors` is true; see the
 * other overload.
 *
 * @param {unknown} error - The thrown value.
 * @param {ISerializeKitErrorOptions} [options] - `handleUnknownErrors`.
 * @returns {ISerializedKitError | undefined} The response, or `undefined` for an
 * error that isn't a kit error.
 *
 * @example
 * ```typescript
 * app.use((err, req, res, next) => {
 *     const out = serializeKitError(err);
 *     if (!out) return next(err);
 *     res.status(out.status).type(out.contentType).send(JSON.stringify(out.body));
 * });
 * ```
 */
export function serializeKitError(
    error: unknown,
    options?: ISerializeKitErrorOptions
): ISerializedKitError | undefined;

/**
 * Implementation of both overloads above. With `handleUnknownErrors`, it never
 * throws: a thrown value that throws when it is read (a getter or a Proxy)
 * gives the masked 500, as an unknown error would.
 * @param {unknown} error - The thrown value.
 * @param {ISerializeKitErrorOptions} [options] - `handleUnknownErrors`.
 * @returns {ISerializedKitError | undefined} The response, or `undefined`.
 */
export function serializeKitError(
    error: unknown,
    options?: ISerializeKitErrorOptions
): ISerializedKitError | undefined {
    const handleUnknownErrors = Boolean(options?.handleUnknownErrors);
    try {
        if (isKitError(error) && typeof error.toJSON === "function") {
            return fromKitError(error);
        }
        return handleUnknownErrors ? fromUnknownError(error) : undefined;
    } catch (failure) {
        if (!handleUnknownErrors) {
            throw failure;
        }
        return internalServerError();
    }
}
