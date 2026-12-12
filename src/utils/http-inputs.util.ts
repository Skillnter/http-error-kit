import { IFormatter } from "../types/formatter.type";
import { RESERVED_ERROR_MEMBERS } from "../constants/reserved-error-members.constant";

/**
 * Copies the own enumerable members of `source` onto a kit error, like
 * `Object.assign`, except members the error inherits (its methods, getters and
 * brand) and the reserved ones. A formatter's output or a `details` object can
 * carry client-supplied keys such as `toJSON` or `headers`; copied as is, they
 * would break `toJSON()` or set response headers.
 * @param {Error} error - The error being constructed.
 * @param {object} source - The formatter output or object argument.
 * @returns {void} Does not return a value.
 * @internal
 */
const assignErrorData = (error: Error, source: object): void => {
    for (const key of Reflect.ownKeys(source)) {
        const inherited =
            key in error && !Object.prototype.hasOwnProperty.call(error, key);
        if (
            Object.prototype.propertyIsEnumerable.call(source, key) &&
            !inherited &&
            !RESERVED_ERROR_MEMBERS.has(key)
        ) {
            Reflect.set(error, key, Reflect.get(source, key));
        }
    }
};

/**
 * Applies a KitHttpError's inputs to an error instance: the formatter's output
 * when a formatter is given, otherwise `details` and any object arguments, never
 * overwriting the error's methods, getters or internal state. Then
 * `statusCode` and `message` are set from the inputs, so they are always the
 * HTTP status and the message string whatever the formatter returns (adapters
 * read `statusCode`; logs read `message`). Shared with the root classes.
 * @param {Error & Record<string, unknown>} error - The error being constructed.
 * @param {IFormatter | undefined} formatter - The formatter to apply, if any.
 * @param {number} statusCode - The HTTP status code.
 * @param {string} message - The message.
 * @param {unknown} details - Additional details.
 * @param {unknown[]} args - Additional arguments for the formatter.
 * @returns {void} Does not return a value.
 * @internal
 */
export const applyHttpInputs = (
    error: Error & Record<string, unknown>,
    formatter: IFormatter | undefined,
    statusCode: number,
    message: string,
    details: unknown,
    args: unknown[]
): void => {
    if (formatter) {
        const output: unknown = formatter(
            statusCode,
            message,
            details,
            ...args
        );
        if (typeof output === "object" && output !== null) {
            assignErrorData(error, output);
        }
    } else {
        error.details = details;
        for (const arg of args) {
            if (typeof arg === "object" && arg !== null) {
                assignErrorData(error, arg);
            }
        }
    }
    error.statusCode = statusCode;
    error.message = message;
};
