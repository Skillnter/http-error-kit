import { IRawInput } from "./input.interface";

/**
 * The parts of a kit error the serializer reads. Kit errors from another build
 * or copy of the package have them too.
 */
export interface ISerializableError {
    /**
     * The status code on the error, which code outside the kit may have changed.
     * @type {unknown}
     */
    statusCode?: unknown;

    /**
     * Headers set with `setHeader()` or `setHeaders()`.
     * @type {unknown}
     */
    headers?: unknown;

    /**
     * The response body.
     * @returns {unknown} The body.
     */
    toJSON(): unknown;

    /**
     * The arguments the error was created with.
     * @returns {IRawInput} The status code, message, details and extra arguments.
     */
    getInputs?(): IRawInput;
}
