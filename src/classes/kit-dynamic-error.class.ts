import { getStatusDescription } from "http-response-status-code";
import { IFormatter } from "../types/formatter.type";
import { IRawInput } from "../interfaces/input.interface";
import { IKitError } from "../interfaces/kit-error.interface";
import { KIT_ERROR_BRAND } from "../constants/kit-error-brand.constant";
import { KitErrorKind } from "../types/kit-error-kind.type";
import { dynamicErrorKinds } from "../utils/kit-brand.util";
import { nameError } from "../utils/error-name.util";
import { sharedConfig } from "../utils/shared-config.util";
import { toFetchResponse } from "../utils/fetch-response.util";
import { applyHttpInputs } from "../utils/http-inputs.util";

/**
 * Whether `installBrand()` has put the brand getter on KitDynamicError.prototype.
 */
let brandInstalled = false;

/**
 * Puts the shared brand on KitDynamicError.prototype: a getter returning each
 * error's kind. Done when the first root-class error is created rather than in
 * the class body: a computed member (`get [KIT_ERROR_BRAND]()`) referencing an
 * imported symbol makes bundlers keep the class, and with it every root class's
 * base, in apps that never create a root-class error.
 * @returns {void} Does not return a value.
 */
const installBrand = (): void => {
    if (!brandInstalled) {
        brandInstalled = true;
        Object.defineProperty(KitDynamicError.prototype, KIT_ERROR_BRAND, {
            configurable: true,
            get(this: object): KitErrorKind | undefined {
                return dynamicErrorKinds.get(this);
            },
        });
    }
};

/**
 * Base of the root classes (`NotFoundError` and the others imported from
 * "http-error-kit"). Each error takes its kind from the configuration when it is
 * created, as in 1.x:
 *
 * - **general** (no global formatter set): it behaves like a KitGeneralError.
 *   `toJSON()` is `{ statusCode, message, details }`, and a global formatter set
 *   later doesn't change it. `isKitGeneralError()` and `instanceof KitGeneralError`
 *   are true.
 * - **http** (a global formatter set): it behaves like a KitHttpError. The
 *   formatter shapes `toJSON()`. `isKitHttpError()` and `instanceof KitHttpError`
 *   are true.
 *
 * The kind belongs to the error, not to its class: 1.x re-pointed the class's
 * prototype instead, which emptied `message` and changed errors created earlier.
 * `message`, `name` and `statusCode` are always set.
 *
 * @internal Not exported: import the root classes, or KitHttpError and
 * KitGeneralError to construct errors by status code.
 */
export class KitDynamicError extends Error implements IKitError {
    /**
     * Allows for dynamic assignment of arbitrary properties (a formatter's output).
     * @type {unknown}
     */
    [key: string]: unknown;

    /**
     * The HTTP status code associated with the error.
     * @type {number}
     */
    statusCode!: number;

    /**
     * A human-readable error message.
     * @type {string}
     */
    message!: string;

    /**
     * Additional details about the error, if any.
     * @type {*}
     */
    details?: unknown;

    /**
     * HTTP response headers associated with this error (e.g. WWW-Authenticate, Retry-After).
     * @type {Record<string, string> | undefined}
     */
    headers?: Record<string, string>;

    /**
     * Formatter set with `setFormatter()`, which overrides the global one.
     * @private
     */
    private instanceFormatter?: IFormatter;

    /**
     * The raw input data associated with this instance.
     * @private
     */
    private rawInputs: IRawInput;

    /**
     * @param {number} statusCode - The HTTP status code.
     * @param {string} name - The class name, for `name` and stack traces.
     * @param {string} [message] - The message. Defaults to the status phrase.
     * @param {unknown} [details] - Additional error details.
     * @param {unknown[]} args - Additional arguments for the formatter.
     */
    constructor(
        statusCode: number,
        name: string,
        message: string | undefined,
        details: unknown,
        args: unknown[]
    ) {
        const text =
            message === undefined || message === null
                ? String(getStatusDescription(statusCode))
                : String(message);
        super(text);
        installBrand();
        Object.setPrototypeOf(this, new.target.prototype);
        const config = sharedConfig();
        const kind: KitErrorKind = config.useKitHttpErrors ? "http" : "general";
        dynamicErrorKinds.set(this, kind);
        if (kind === "http") {
            this.rawInputs = { statusCode, message: text, details, args };
            applyHttpInputs(
                this,
                config.formatter,
                statusCode,
                text,
                details,
                args
            );
        } else {
            // KitGeneralError takes no formatter arguments.
            this.rawInputs = { statusCode, message: text, details, args: [] };
            this.statusCode = statusCode;
            this.message = text;
            this.details = details;
        }
        // A root class extends KitDynamicError directly; a subclass you write of
        // a root class is named after itself.
        const ownClass =
            Object.getPrototypeOf(new.target) === KitDynamicError
                ? new.target
                : KitDynamicError;
        nameError(this, name, ownClass, new.target);
    }

    /**
     * Returns the raw input data associated with this instance.
     * @returns {IRawInput} The raw input data associated with this instance.
     */
    getInputs(): IRawInput {
        return this.rawInputs;
    }

    /**
     * Sets a formatter for this error only, overriding the global one.
     * @param {IFormatter} formatter - The formatter.
     * @returns {this} The current instance for method chaining.
     */
    setFormatter(formatter: IFormatter): this {
        this.instanceFormatter = formatter;
        const { statusCode, message, details, args } = this.rawInputs;
        applyHttpInputs(this, formatter, statusCode, message, details, args);
        return this;
    }

    /**
     * The response body. A general-kind error ignores global formatters, like
     * KitGeneralError; an http-kind error uses its own formatter, then the global
     * one, like KitHttpError.
     * @returns {unknown} A JSON-compatible representation of this error.
     */
    toJSON(): unknown {
        const { statusCode, message, details, args } = this.rawInputs;
        if (
            dynamicErrorKinds.get(this) === "general" &&
            !this.instanceFormatter
        ) {
            // As KitGeneralError: the instance's own fields.
            return {
                statusCode: this.statusCode,
                message: this.message,
                details: this.details,
            };
        }
        // As KitHttpError: its own formatter, then the global one, then the inputs.
        const formatter = this.instanceFormatter ?? sharedConfig().formatter;
        if (formatter) {
            return formatter(statusCode, message, details, ...args);
        }
        return { statusCode, message, details };
    }

    /**
     * Sets a response header for this error instance.
     * @param {string} name - The header field name.
     * @param {string} value - The header field value.
     * @returns {this} The current instance for method chaining.
     */
    setHeader(name: string, value: string): this {
        return this.setHeaders({ [name]: value });
    }

    /**
     * Sets multiple response headers for this error instance.
     * @param {Record<string, string>} headers - Header names and values.
     * @returns {this} The current instance for method chaining.
     */
    setHeaders(headers: Record<string, string>): this {
        if (!this.headers) {
            this.headers = {};
        }
        Object.assign(this.headers, headers);
        return this;
    }

    /**
     * Converts this error into a Fetch API `Response`: the `toJSON()` body, the
     * status code, the error's headers, and `application/problem+json` when the
     * body is Problem Details.
     * @param {ResponseInit} [init] - Optional ResponseInit configuration to supplement the response.
     * @returns {Response} The response.
     */
    toResponse(init?: ResponseInit): Response {
        return toFetchResponse(
            this.toJSON(),
            this.rawInputs.statusCode,
            this.headers,
            init
        );
    }
}
