import {
    CODES as STATUS_CODES,
    getStatusDescription,
    getStatusReferenceUrl,
} from "http-response-status-code";
import { IFormatter } from "./types/formatter.type";
import { IRawInput } from "./interfaces/input.interface";
import {
    IRfcProblemDetails,
    IProblemDetails,
} from "./interfaces/rfc.interface";
import { IProblemDetailsOptions } from "./interfaces/problem-details-options.interface";
import { KitGeneralError, isKitGeneralError } from "./general.error";
import { KIT_ERROR_BRAND } from "./constants/kit-error-brand.constant";
import { PROBLEM_DETAILS_MEMBERS } from "./constants/problem-details-members.constant";
import { acceptDynamicKind, kitErrorKind } from "./utils/kit-brand.util";
import { applyHttpInputs } from "./utils/http-inputs.util";
import { nameError } from "./utils/error-name.util";
import { sharedConfig } from "./utils/shared-config.util";
import { toFetchResponse } from "./utils/fetch-response.util";

export {
    IRfcProblemDetails,
    IProblemDetails,
    IProblemDetailsOptions,
    isKitGeneralError,
};

/**
 * Represents a customizable error with a status code, message, and optional details.
 * @extends {Error}
 *
 * @example
 * ```typescript
 * throw new KitHttpError(404, "User not found", { userId: "123" });
 * ```
 */
export class KitHttpError extends Error {
    /**
     * Allows for dynamic assignment of arbitrary properties.
     * @type {unknown}
     */
    [key: string]: unknown;

    /**
     * The HTTP status code associated with the error. Always set, also when a
     * formatter is active.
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
     * An instance-specific formatter function to override the global formatter.
     * @private
     * @type {(statusCode: number, message: string, details?: unknown, ...args: unknown[]) => unknown}
     */
    private instanceFormatter?: IFormatter;

    /**
     * The raw input data associated with this instance.
     * @private
     * @type {IRawInput}
     */
    private rawInputs: IRawInput;

    /**
     * Brand shared by every build and copy of http-error-kit, so `isKitHttpError()`
     * recognises this error even where `instanceof KitHttpError` fails (an error
     * created by the ES module build and checked by the CommonJS build, or the reverse).
     * @internal
     */
    get [KIT_ERROR_BRAND](): "http" {
        return "http";
    }

    /**
     * Initializes a new instance of the KitHttpError class.
     * @param {number} statusCode - The HTTP status code associated with the error.
     * @param {string} message - A human-readable error message.
     * @param {*} [details] - Additional details about the error, if any.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(
        statusCode: number,
        message: string,
        details?: unknown,
        ...args: unknown[]
    ) {
        /* istanbul ignore next */
        super(message);
        this.rawInputs = { statusCode, message, details, args };
        applyHttpInputs(
            this,
            sharedConfig().formatter,
            statusCode,
            String(message),
            details,
            args
        );
        Object.setPrototypeOf(this, new.target.prototype);
        nameError(this, "KitHttpError", KitHttpError, new.target);
    }

    /**
     * Configures a global formatter function for all instances of KitHttpError.
     * This formatter will be used to format error details unless an instance-specific formatter is provided.
     * @param {(statusCode: number, message: string, details?: unknown, ...args: unknown[]) => unknown} [formatter] - A function to format error details, which takes the status code, message, optional details, and additional arguments as parameters.
     * @returns {void} Does not return a value.
     */
    static _configureFormatter(formatter?: IFormatter): void {
        sharedConfig().formatter = formatter;
    }

    /**
     * Sets a custom formatter function for this instance, which will be used to format error details.
     * This will override any global formatter function set by `KitHttpErrorConfig.configureFormatter()`.
     * @param {IFormatter} formatter - A function to format error details, which takes the status code, message, optional details, and additional arguments as parameters.
     * @returns {this} The current instance for method chaining.
     */
    setFormatter(formatter: IFormatter): this {
        this.instanceFormatter = formatter;
        applyHttpInputs(
            this,
            formatter,
            this.rawInputs.statusCode,
            String(this.rawInputs.message),
            this.rawInputs.details,
            this.rawInputs.args
        );

        return this;
    }

    /**
     * Returns the raw input data associated with this instance.
     * @returns {IRawInput} The raw input data associated with this instance.
     */
    getInputs() {
        return this.rawInputs;
    }

    /**
     * Returns a JSON-compatible object representation of this instance.
     * If a formatter function is provided (either globally or instance-specific),
     * it will be used to format the error details.
     * Otherwise, the object will contain the `statusCode`, `message`, and `details` properties.
     * @returns {{statusCode: number, message: string, details: unknown}} A JSON-compatible object representation of this instance.
     */
    toJSON() {
        const formatter = this.instanceFormatter ?? sharedConfig().formatter;
        if (formatter) {
            return formatter(
                this.rawInputs.statusCode,
                this.rawInputs.message,
                this.rawInputs.details,
                ...this.rawInputs.args
            );
        }
        return {
            statusCode: this.rawInputs.statusCode,
            message: this.rawInputs.message,
            details: this.rawInputs.details,
        };
    }

    /**
     * Sets a response header for this error instance.
     *
     * @param {string} name - The header field name.
     * @param {string} value - The header field value.
     * @returns {this} The current instance for method chaining.
     *
     * @example
     * ```typescript
     * throw new UnauthorizedError("Session expired")
     *     .setHeader("WWW-Authenticate", 'Bearer error="token_expired"');
     * ```
     */
    setHeader(name: string, value: string): this {
        return this.setHeaders({ [name]: value });
    }

    /**
     * Sets multiple response headers for this error instance.
     *
     * @param {Record<string, string>} headers - An object containing key-value pairs of headers.
     * @returns {this} The current instance for method chaining.
     *
     * @example
     * ```typescript
     * throw new TooManyRequestsError("Rate limit exceeded")
     *     .setHeaders({ "Retry-After": "60", "X-RateLimit-Limit": "100" });
     * ```
     */
    setHeaders(headers: Record<string, string>): this {
        if (!this.headers) {
            this.headers = {};
        }
        Object.assign(this.headers, headers);
        return this;
    }

    /**
     * Converts this error instance into a WHATWG standard Fetch Response object.
     * Compatible with Next.js App Router, Cloudflare Workers, Hono, Bun, and modern Node.js runtimes.
     *
     * @param {ResponseInit} [init] - Optional ResponseInit configuration to override or supplement the response.
     * @returns {Response} A Fetch API Response instance containing the serialized error body and HTTP status.
     *
     * @example
     * ```typescript
     * export async function GET() {
     *     const err = new NotFoundError("Resource not found");
     *     return err.toResponse();
     * }
     * ```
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

// Root-class errors (`new NotFoundError()` from "http-error-kit") created while a
// global formatter is set are KitHttpError-based too: `instanceof KitHttpError` is
// true for them, as in 1.x.
acceptDynamicKind(KitHttpError, "http");

/**
 * Type guard that checks if an unknown value is a KitHttpError.
 * Works across the ES module and CommonJS builds and across copies of this package:
 * it checks the shared brand, and falls back to the shape of errors created by 1.x.
 *
 * @param {unknown} error - The value to check.
 * @returns {boolean} True if the error is a KitHttpError, false otherwise.
 *
 * @example
 * ```typescript
 * import { isKitHttpError } from "http-error-kit";
 *
 * if (isKitHttpError(err)) {
 *     console.log(err.statusCode, err.toJSON());
 * }
 * ```
 */
export const isKitHttpError = (error: unknown): error is KitHttpError => {
    // A branded error (2.x, from any build or copy) is decided by its brand alone.
    const kind = kitErrorKind(error);
    if (kind !== undefined) {
        return kind === "http";
    }
    // Unbranded: this copy's classes, or the shape of an error created by 1.x.
    return (
        error instanceof KitHttpError ||
        (error instanceof Error &&
            typeof (error as KitHttpError).getInputs === "function" &&
            typeof (error as KitHttpError).toJSON === "function" &&
            typeof (error as KitHttpError).setFormatter === "function")
    );
};

/**
 * Type guard that checks if an unknown value is either a KitHttpError or a KitGeneralError.
 *
 * @param {unknown} error - The value to check.
 * @returns {boolean} True if the error is a KitHttpError or KitGeneralError, false otherwise.
 *
 * @example
 * ```typescript
 * import { isKitError } from "http-error-kit";
 *
 * if (isKitError(err)) {
 *     res.status(err.statusCode).json(err.toJSON());
 * }
 * ```
 */
export const isKitError = (
    error: unknown
): error is KitHttpError | KitGeneralError => {
    return isKitHttpError(error) || isKitGeneralError(error);
};

/**
 * Built-in formatter for RFC 9457 Problem Details (which obsoletes RFC 7807).
 *
 * - `type`: the specification of the status code in the IANA HTTP Status Code
 *   Registry (e.g. RFC 9110, Section 15.5.5 for `404`), or the registry itself for
 *   unregistered codes.
 * - `title`: the status phrase ("Not Found"). RFC 9457 §3.1.3: the title is the
 *   same for every occurrence of a problem type; for `about:blank`-style status
 *   problems it is the HTTP reason phrase.
 * - `detail`: the explanation of this occurrence (§3.1.4): the message, and a
 *   string `details` after it (`"Invalid input: email must be valid"`). Left out
 *   when the message is only the status phrase and there is no string `details`.
 * - An object `details` becomes extension members (§3.2), except keys that would
 *   overwrite `type`, `title`, `status`, `detail` or `instance`. Validation issues
 *   (`details.issues`, as the zod, valibot and typebox transformers send them, or
 *   an array `details`) become `invalidParams`.
 * - `instance`: the first extra argument, if it is a string.
 *
 * For the 1.x shape (message as `title`, object `details` as `invalidParams`), use
 * `legacyProblemDetailsFormatter` or `KitHttpErrorConfig.useProblemDetails({ legacyProblemDetails: true })`.
 *
 * @param {number} statusCode - The HTTP status code.
 * @param {string} message - The error message: this occurrence's explanation.
 * @param {unknown} [details] - A string adds to `detail`; an object adds extension members.
 * @param {...unknown} args - If the first argument is a string, it is used as the instance URI.
 * @returns {IRfcProblemDetails} A Problem Details object.
 *
 * @example
 * ```typescript
 * new NotFoundError("User 42 not found", { userId: "42" });
 * // { type: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5",
 * //   title: "Not Found", status: 404, detail: "User 42 not found", userId: "42" }
 * ```
 */
export const problemDetailsFormatter: IFormatter = (
    statusCode: number,
    message: string,
    details?: unknown,
    ...args: unknown[]
): IRfcProblemDetails => {
    const [firstArg] = args;
    const title = getStatusDescription(statusCode) ?? "Unknown Error";

    const problem: IRfcProblemDetails = {
        type: getStatusReferenceUrl(statusCode),
        title,
        status: statusCode,
    };

    const text =
        message === undefined || message === null ? "" : String(message);
    const explains = text !== "" && text !== title;
    const extra =
        typeof details === "string" && details !== "" ? details : undefined;
    const detail =
        explains && extra ? `${text}: ${extra}` : explains ? text : extra;
    if (detail !== undefined) {
        problem.detail = detail;
    }

    if (Array.isArray(details)) {
        problem.invalidParams = details;
    } else if (typeof details === "object" && details !== null) {
        for (const [key, value] of Object.entries(details)) {
            if (
                !PROBLEM_DETAILS_MEMBERS.has(key) &&
                key !== "issues" &&
                key !== "__proto__"
            ) {
                problem[key] = value;
            }
        }
        const { issues } = details as { issues?: unknown };
        if (Array.isArray(issues)) {
            problem.invalidParams = issues;
        } else if (issues !== undefined) {
            problem.issues = issues;
        }
    }

    if (typeof firstArg === "string") {
        problem.instance = firstArg;
    }

    return problem;
};

/**
 * The 1.x Problem Details formatter, kept for clients that depend on its shape:
 * the message is the `title`, a string `details` is the `detail`, and an object
 * `details` is `invalidParams`. RFC 9457 expects `title` to be the same for every
 * occurrence, so prefer `problemDetailsFormatter`.
 *
 * @param {number} statusCode - The HTTP status code.
 * @param {string} message - Used as the `title`.
 * @param {unknown} [details] - A string becomes `detail`; an object or array becomes `invalidParams`.
 * @param {...unknown} args - If the first argument is a string, it is used as the instance URI.
 * @returns {IRfcProblemDetails} A Problem Details object in the 1.x shape.
 */
export const legacyProblemDetailsFormatter: IFormatter = (
    statusCode: number,
    message: string,
    details?: unknown,
    ...args: unknown[]
): IRfcProblemDetails => {
    const [firstArg] = args;

    const problem: IRfcProblemDetails = {
        type: getStatusReferenceUrl(statusCode),
        title: message,
        status: statusCode,
    };

    if (typeof details === "string") {
        problem.detail = details;
    } else if (typeof details === "object" && details !== null) {
        problem.invalidParams = details;
    }

    if (typeof firstArg === "string") {
        problem.instance = firstArg;
    }

    return problem;
};

/**
 * Alias for problemDetailsFormatter.
 */
export const rfcProblemDetailsFormatter = problemDetailsFormatter;

/**
 * Configuration class for KitHttpError.
 * Provides methods to configure the formatter function used by KitHttpError instances.
 *
 * @example
 * ```typescript
 * import { KitHttpErrorConfig, problemDetailsFormatter } from "http-error-kit";
 *
 * KitHttpErrorConfig.configureFormatter(problemDetailsFormatter);
 * ```
 */
export class KitHttpErrorConfig {
    /**
     * Configures a global formatter function for all instances of KitHttpError.
     * This formatter will be used to format error details unless an instance-specific formatter is provided.
     * When this method is called, KitHttpError-based errors will be used globally.
     * @param {(statusCode: number, message: string, details?: unknown, ...args: unknown[]) => unknown} formatter - A function to format error details, which takes the status code, message, optional details, and additional arguments as parameters.
     * @returns {void} Does not return a value.
     *
     * @example
     * ```typescript
     * KitHttpErrorConfig.configureFormatter((status, msg, details) => ({
     *     error: { status, message: msg, details }
     * }));
     * ```
     */
    static configureFormatter(formatter: IFormatter): void {
        KitHttpError._configureFormatter(formatter);
        sharedConfig().useKitHttpErrors = true; // Switch to using KitHttpError-based errors globally
    }

    /**
     * Activates RFC 9457 Problem Details formatting globally for all KitHttpError instances.
     * When called, all KitHttpError instances will be formatted as Problem Details objects.
     *
     * @param {IProblemDetailsOptions} [options] - `legacyProblemDetails: true` keeps the 1.x shape
     * (message as `title`); see `legacyProblemDetailsFormatter`.
     * @returns {void} Does not return a value.
     *
     * @example
     * ```typescript
     * import { KitHttpErrorConfig } from "http-error-kit";
     *
     * KitHttpErrorConfig.useProblemDetails();
     * ```
     */
    static useProblemDetails(options?: IProblemDetailsOptions): void {
        KitHttpErrorConfig.configureFormatter(
            options?.legacyProblemDetails
                ? legacyProblemDetailsFormatter
                : problemDetailsFormatter
        );
    }

    /**
     * Alias for useProblemDetails.
     * @param {IProblemDetailsOptions} [options] - `legacyProblemDetails: true` keeps the 1.x shape.
     */
    static useRfcProblemDetails(options?: IProblemDetailsOptions): void {
        KitHttpErrorConfig.useProblemDetails(options);
    }

    /**
     * Checks if KitHttpError-based errors are being used globally.
     *
     * @returns {boolean} True if KitHttpError-based errors are enabled globally, false otherwise.
     *
     * @example
     * ```typescript
     * if (KitHttpErrorConfig.shouldUseKitHttpErrors()) {
     *     console.log("Global KitHttpError formatting is active");
     * }
     * ```
     */
    static shouldUseKitHttpErrors(): boolean {
        return sharedConfig().useKitHttpErrors;
    }

    /**
     * Resets the global formatter function and disables KitHttpError-based errors globally.
     *
     * @returns {void} Does not return a value.
     *
     * @example
     * ```typescript
     * KitHttpErrorConfig.resetFormatter();
     * ```
     */
    static resetFormatter(): void {
        KitHttpError._configureFormatter(undefined);
        sharedConfig().useKitHttpErrors = false;
    }
}

/**
 * Creates a new instance of the KitHttpError class with a status code of 400, Bad Request.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new BadRequestError("Operation failed", { code: "BadRequestError" });
 * ```
 */
export class BadRequestError extends KitHttpError {
    /**
     * Creates a new instance of the BadRequestError class.
     * @param {string} message - The error message. Defaults to "Bad Request" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_400 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_400)),
            details,
            ...args
        );
        nameError(this, "BadRequestError", BadRequestError, new.target);
    }
}

/**
 * Creates a new instance of the KitHttpError class with a status code of 401, Unauthorized.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new UnauthorizedError("Operation failed", { code: "UnauthorizedError" });
 * ```
 */
export class UnauthorizedError extends KitHttpError {
    /**
     * Creates a new instance of the UnauthorizedError class.
     * @param {string} [message] - The error message. Defaults to "Unauthorized" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_401 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_401)),
            details,
            ...args
        );
        nameError(this, "UnauthorizedError", UnauthorizedError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 402, Payment Required.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new PaymentRequiredError("Operation failed", { code: "PaymentRequiredError" });
 * ```
 */
export class PaymentRequiredError extends KitHttpError {
    /**
     * Creates a new instance of the PaymentRequiredError class.
     * @param {string} [message] - The error message. Defaults to "Payment Required" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_402 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_402)),
            details,
            ...args
        );
        nameError(
            this,
            "PaymentRequiredError",
            PaymentRequiredError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 403, Forbidden.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new ForbiddenError("Operation failed", { code: "ForbiddenError" });
 * ```
 */
export class ForbiddenError extends KitHttpError {
    /**
     * Creates a new instance of the ForbiddenError class.
     * @param {string} [message] - The error message. Defaults to "Forbidden" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_403 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_403)),
            details,
            ...args
        );
        nameError(this, "ForbiddenError", ForbiddenError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 404, Not Found.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new NotFoundError("Operation failed", { code: "NotFoundError" });
 * ```
 */
export class NotFoundError extends KitHttpError {
    /**
     * Creates a new instance of the NotFoundError class.
     * @param {string} [message] - The error message. Defaults to "Not Found" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_404 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_404)),
            details,
            ...args
        );
        nameError(this, "NotFoundError", NotFoundError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 405, Method Not Allowed.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new MethodNotAllowedError("Operation failed", { code: "MethodNotAllowedError" });
 * ```
 */
export class MethodNotAllowedError extends KitHttpError {
    /**
     * Creates a new instance of the MethodNotAllowedError class.
     * @param {string} [message] - The error message. Defaults to "Method Not Allowed" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_405 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_405)),
            details,
            ...args
        );
        nameError(
            this,
            "MethodNotAllowedError",
            MethodNotAllowedError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 406, Not Acceptable.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new NotAcceptableError("Operation failed", { code: "NotAcceptableError" });
 * ```
 */
export class NotAcceptableError extends KitHttpError {
    /**
     * Creates a new instance of the NotAcceptableError class.
     * @param {string} [message] - The error message. Defaults to "Not Acceptable" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_406 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_406)),
            details,
            ...args
        );
        nameError(this, "NotAcceptableError", NotAcceptableError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 407, Proxy Authentication Required.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new ProxyAuthenticationRequiredError("Operation failed", { code: "ProxyAuthenticationRequiredError" });
 * ```
 */
export class ProxyAuthenticationRequiredError extends KitHttpError {
    /**
     * Creates a new instance of the ProxyAuthenticationRequiredError class.
     * @param {string} [message] - The error message. Defaults to "Proxy Authentication Required" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_407 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_407)),
            details,
            ...args
        );
        nameError(
            this,
            "ProxyAuthenticationRequiredError",
            ProxyAuthenticationRequiredError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 408, Request Timeout.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new RequestTimeoutError("Operation failed", { code: "RequestTimeoutError" });
 * ```
 */
export class RequestTimeoutError extends KitHttpError {
    /**
     * Creates a new instance of the RequestTimeoutError class.
     * @param {string} [message] - The error message. Defaults to "Request Timeout" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_408 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_408)),
            details,
            ...args
        );
        nameError(this, "RequestTimeoutError", RequestTimeoutError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 409, Conflict.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new ConflictError("Operation failed", { code: "ConflictError" });
 * ```
 */
export class ConflictError extends KitHttpError {
    /**
     * Creates a new instance of the ConflictError class.
     * @param {string} [message] - The error message. Defaults to "Conflict" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_409 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_409)),
            details,
            ...args
        );
        nameError(this, "ConflictError", ConflictError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 410, Gone.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new GoneError("Operation failed", { code: "GoneError" });
 * ```
 */
export class GoneError extends KitHttpError {
    /**
     * Creates a new instance of the GoneError class.
     * @param {string} [message] - The error message. Defaults to "Gone" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_410 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_410)),
            details,
            ...args
        );
        nameError(this, "GoneError", GoneError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 411, Length Required.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new LengthRequiredError("Operation failed", { code: "LengthRequiredError" });
 * ```
 */
export class LengthRequiredError extends KitHttpError {
    /**
     * Creates a new instance of the LengthRequiredError class.
     * @param {string} [message] - The error message. Defaults to "Length Required" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_411 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_411)),
            details,
            ...args
        );
        nameError(this, "LengthRequiredError", LengthRequiredError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 412, Precondition Failed.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new PreconditionFailedError("Operation failed", { code: "PreconditionFailedError" });
 * ```
 */
export class PreconditionFailedError extends KitHttpError {
    /**
     * Creates a new instance of the PreconditionFailedError class.
     * @param {string} [message] - The error message. Defaults to "Precondition Failed" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_412 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_412)),
            details,
            ...args
        );
        nameError(
            this,
            "PreconditionFailedError",
            PreconditionFailedError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 413, Content Too Large.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new ContentTooLargeError("Operation failed", { code: "ContentTooLargeError" });
 * ```
 */
export class ContentTooLargeError extends KitHttpError {
    /**
     * Creates a new instance of the ContentTooLargeError class.
     * @param {string} [message] - The error message. Defaults to "Content Too Large" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_413 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_413)),
            details,
            ...args
        );
        nameError(
            this,
            "ContentTooLargeError",
            ContentTooLargeError,
            new.target
        );
    }
}

/**
 * @deprecated Renamed to ContentTooLargeError, the RFC 9110 name for 413 Content Too Large.
 * The same class: `instanceof` and the type guards match both names.
 */
export const RequestTooLongError = ContentTooLargeError;
/** @deprecated Renamed to ContentTooLargeError. */
export type RequestTooLongError = ContentTooLargeError;
/**
 * Creates a new instance of the KitHttpError class with a status code of 414, URI Too Long.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new UriTooLongError("Operation failed", { code: "UriTooLongError" });
 * ```
 */
export class UriTooLongError extends KitHttpError {
    /**
     * Creates a new instance of the UriTooLongError class.
     * @param {string} [message] - The error message. Defaults to "URI Too Long" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_414 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_414)),
            details,
            ...args
        );
        nameError(this, "UriTooLongError", UriTooLongError, new.target);
    }
}

/**
 * @deprecated Renamed to UriTooLongError, the RFC 9110 name for 414 URI Too Long.
 * The same class: `instanceof` and the type guards match both names.
 */
export const RequestUriTooLongError = UriTooLongError;
/** @deprecated Renamed to UriTooLongError. */
export type RequestUriTooLongError = UriTooLongError;
/**
 * Creates a new instance of the KitHttpError class with a status code of 415, Unsupported Media Type.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new UnsupportedMediaTypeError("Operation failed", { code: "UnsupportedMediaTypeError" });
 * ```
 */
export class UnsupportedMediaTypeError extends KitHttpError {
    /**
     * Creates a new instance of the UnsupportedMediaTypeError class.
     * @param {string} [message] - The error message. Defaults to "Unsupported Media Type" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_415 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_415)),
            details,
            ...args
        );
        nameError(
            this,
            "UnsupportedMediaTypeError",
            UnsupportedMediaTypeError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 416, Range Not Satisfiable.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new RangeNotSatisfiableError("Operation failed", { code: "RangeNotSatisfiableError" });
 * ```
 */
export class RangeNotSatisfiableError extends KitHttpError {
    /**
     * Creates a new instance of the RangeNotSatisfiableError class.
     * @param {string} [message] - The error message. Defaults to "Range Not Satisfiable" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_416 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_416)),
            details,
            ...args
        );
        nameError(
            this,
            "RangeNotSatisfiableError",
            RangeNotSatisfiableError,
            new.target
        );
    }
}

/**
 * @deprecated Renamed to RangeNotSatisfiableError, the RFC 9110 name for 416 Range Not Satisfiable.
 * The same class: `instanceof` and the type guards match both names.
 */
export const RequestedRangeNotSatisfiableError = RangeNotSatisfiableError;
/** @deprecated Renamed to RangeNotSatisfiableError. */
export type RequestedRangeNotSatisfiableError = RangeNotSatisfiableError;
/**
 * Creates a new instance of the KitHttpError class with a status code of 417, Expectation Failed.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new ExpectationFailedError("Operation failed", { code: "ExpectationFailedError" });
 * ```
 */
export class ExpectationFailedError extends KitHttpError {
    /**
     * Creates a new instance of the ExpectationFailedError class.
     * @param {string} [message] - The error message. Defaults to "Expectation Failed" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_417 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_417)),
            details,
            ...args
        );
        nameError(
            this,
            "ExpectationFailedError",
            ExpectationFailedError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 418, I'm a teapot.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new ImATeapotError("Operation failed", { code: "ImATeapotError" });
 * ```
 */
export class ImATeapotError extends KitHttpError {
    /**
     * Creates a new instance of the ImATeapotError class.
     * @param {string} [message] - The error message. Defaults to "I'm a teapot" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_418 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_418)),
            details,
            ...args
        );
        nameError(this, "ImATeapotError", ImATeapotError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 419, Insufficient Space on Resource.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new InsufficientSpaceOnResourceError("Operation failed", { code: "InsufficientSpaceOnResourceError" });
 * ```
 */
export class InsufficientSpaceOnResourceError extends KitHttpError {
    /**
     * Creates a new instance of the InsufficientSpaceOnResourceError class.
     * @param {string} [message] - The error message. Defaults to "Insufficient Space on Resource" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_419 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_419)),
            details,
            ...args
        );
        nameError(
            this,
            "InsufficientSpaceOnResourceError",
            InsufficientSpaceOnResourceError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 420, Method Failure.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new MethodFailureError("Operation failed", { code: "MethodFailureError" });
 * ```
 */
export class MethodFailureError extends KitHttpError {
    /**
     * Creates a new instance of the MethodFailureError class.
     * @param {string} [message] - The error message. Defaults to "Method Failure" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_420 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_420)),
            details,
            ...args
        );
        nameError(this, "MethodFailureError", MethodFailureError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 421, Misdirected Request.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new MisdirectedRequestError("Operation failed", { code: "MisdirectedRequestError" });
 * ```
 */
export class MisdirectedRequestError extends KitHttpError {
    /**
     * Creates a new instance of the MisdirectedRequestError class.
     * @param {string} [message] - The error message. Defaults to "Misdirected Request" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_421 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_421)),
            details,
            ...args
        );
        nameError(
            this,
            "MisdirectedRequestError",
            MisdirectedRequestError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 422, Unprocessable Content.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new UnprocessableContentError("Operation failed", { code: "UnprocessableContentError" });
 * ```
 */
export class UnprocessableContentError extends KitHttpError {
    /**
     * Creates a new instance of the UnprocessableContentError class.
     * @param {string} [message] - The error message. Defaults to "Unprocessable Content" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_422 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_422)),
            details,
            ...args
        );
        nameError(
            this,
            "UnprocessableContentError",
            UnprocessableContentError,
            new.target
        );
    }
}

/**
 * @deprecated Renamed to UnprocessableContentError, the RFC 9110 name for 422 Unprocessable Content.
 * The same class: `instanceof` and the type guards match both names.
 */
export const UnprocessableEntityError = UnprocessableContentError;
/** @deprecated Renamed to UnprocessableContentError. */
export type UnprocessableEntityError = UnprocessableContentError;
/**
 * Creates a new instance of the KitHttpError class with a status code of 423, Locked.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new LockedError("Operation failed", { code: "LockedError" });
 * ```
 */
export class LockedError extends KitHttpError {
    /**
     * Creates a new instance of the LockedError class.
     * @param {string} [message] - The error message. Defaults to "Locked" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_423 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_423)),
            details,
            ...args
        );
        nameError(this, "LockedError", LockedError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 424, Failed Dependency.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new FailedDependencyError("Operation failed", { code: "FailedDependencyError" });
 * ```
 */
export class FailedDependencyError extends KitHttpError {
    /**
     * Creates a new instance of the FailedDependencyError class.
     * @param {string} [message] - The error message. Defaults to "Failed Dependency" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_424 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_424)),
            details,
            ...args
        );
        nameError(
            this,
            "FailedDependencyError",
            FailedDependencyError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 425, Too Early.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new TooEarlyError("Operation failed", { code: "TooEarlyError" });
 * ```
 */
export class TooEarlyError extends KitHttpError {
    /**
     * Creates a new instance of the TooEarlyError class.
     * @param {string} [message] - The error message. Defaults to "Too Early" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_425 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_425)),
            details,
            ...args
        );
        nameError(this, "TooEarlyError", TooEarlyError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 426, Upgrade Required.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new UpgradeRequiredError("Operation failed", { code: "UpgradeRequiredError" });
 * ```
 */
export class UpgradeRequiredError extends KitHttpError {
    /**
     * Creates a new instance of the UpgradeRequiredError class.
     * @param {string} [message] - The error message. Defaults to "Upgrade Required" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_426 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_426)),
            details,
            ...args
        );
        nameError(
            this,
            "UpgradeRequiredError",
            UpgradeRequiredError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 428, Precondition Required.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new PreconditionRequiredError("Operation failed", { code: "PreconditionRequiredError" });
 * ```
 */
export class PreconditionRequiredError extends KitHttpError {
    /**
     * Creates a new instance of the PreconditionRequiredError class.
     * @param {string} [message] - The error message. Defaults to "Precondition Required" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_428 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_428)),
            details,
            ...args
        );
        nameError(
            this,
            "PreconditionRequiredError",
            PreconditionRequiredError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 429, Too Many Requests.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new TooManyRequestsError("Operation failed", { code: "TooManyRequestsError" });
 * ```
 */
export class TooManyRequestsError extends KitHttpError {
    /**
     * Creates a new instance of the TooManyRequestsError class.
     * @param {string} [message] - The error message. Defaults to "Too Many Requests" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_429 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_429)),
            details,
            ...args
        );
        nameError(
            this,
            "TooManyRequestsError",
            TooManyRequestsError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 431, Request Header Fields Too Large.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new RequestHeaderFieldsTooLargeError("Operation failed", { code: "RequestHeaderFieldsTooLargeError" });
 * ```
 */
export class RequestHeaderFieldsTooLargeError extends KitHttpError {
    /**
     * Creates a new instance of the RequestHeaderFieldsTooLargeError class.
     * @param {string} [message] - The error message. Defaults to "Request Header Fields Too Large" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_431 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_431)),
            details,
            ...args
        );
        nameError(
            this,
            "RequestHeaderFieldsTooLargeError",
            RequestHeaderFieldsTooLargeError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 451, Unavailable For Legal Reasons.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new UnavailableForLegalReasonsError("Operation failed", { code: "UnavailableForLegalReasonsError" });
 * ```
 */
export class UnavailableForLegalReasonsError extends KitHttpError {
    /**
     * Creates a new instance of the UnavailableForLegalReasonsError class.
     * @param {string} [message] - The error message. Defaults to "Unavailable For Legal Reasons" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_451 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_451)),
            details,
            ...args
        );
        nameError(
            this,
            "UnavailableForLegalReasonsError",
            UnavailableForLegalReasonsError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 500, Internal Server Error.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new InternalServerError("Operation failed", { code: "InternalServerError" });
 * ```
 */
export class InternalServerError extends KitHttpError {
    /**
     * Creates a new instance of the InternalServerError class.
     * @param {string} [message] - The error message. Defaults to "Internal Server Error" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_500 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_500)),
            details,
            ...args
        );
        nameError(this, "InternalServerError", InternalServerError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 501, Not Implemented.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new NotImplementedError("Operation failed", { code: "NotImplementedError" });
 * ```
 */
export class NotImplementedError extends KitHttpError {
    /**
     * Creates a new instance of the NotImplementedError class.
     * @param {string} [message] - The error message. Defaults to "Not Implemented" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_501 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_501)),
            details,
            ...args
        );
        nameError(this, "NotImplementedError", NotImplementedError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 502, Bad Gateway.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new BadGatewayError("Operation failed", { code: "BadGatewayError" });
 * ```
 */
export class BadGatewayError extends KitHttpError {
    /**
     * Creates a new instance of the BadGatewayError class.
     * @param {string} [message] - The error message. Defaults to "Bad Gateway" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_502 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_502)),
            details,
            ...args
        );
        nameError(this, "BadGatewayError", BadGatewayError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 503, Service Unavailable.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new ServiceUnavailableError("Operation failed", { code: "ServiceUnavailableError" });
 * ```
 */
export class ServiceUnavailableError extends KitHttpError {
    /**
     * Creates a new instance of the ServiceUnavailableError class.
     * @param {string} [message] - The error message. Defaults to "Service Unavailable" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_503 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_503)),
            details,
            ...args
        );
        nameError(
            this,
            "ServiceUnavailableError",
            ServiceUnavailableError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 504, Gateway Timeout.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new GatewayTimeoutError("Operation failed", { code: "GatewayTimeoutError" });
 * ```
 */
export class GatewayTimeoutError extends KitHttpError {
    /**
     * Creates a new instance of the GatewayTimeoutError class.
     * @param {string} [message] - The error message. Defaults to "Gateway Timeout" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_504 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_504)),
            details,
            ...args
        );
        nameError(this, "GatewayTimeoutError", GatewayTimeoutError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 505, HTTP Version Not Supported.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new HttpVersionNotSupportedError("Operation failed", { code: "HttpVersionNotSupportedError" });
 * ```
 */
export class HttpVersionNotSupportedError extends KitHttpError {
    /**
     * Creates a new instance of the HttpVersionNotSupportedError class.
     * @param {string} [message] - The error message. Defaults to "HTTP Version Not Supported" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_505 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_505)),
            details,
            ...args
        );
        nameError(
            this,
            "HttpVersionNotSupportedError",
            HttpVersionNotSupportedError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 506, Variant Also Negotiates.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new VariantAlsoNegotiatesError("Operation failed", { code: "VariantAlsoNegotiatesError" });
 * ```
 */
export class VariantAlsoNegotiatesError extends KitHttpError {
    /**
     * Creates a new instance of the VariantAlsoNegotiatesError class.
     * @param {string} [message] - The error message. Defaults to "Variant Also Negotiates" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_506 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_506)),
            details,
            ...args
        );
        nameError(
            this,
            "VariantAlsoNegotiatesError",
            VariantAlsoNegotiatesError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 507, Insufficient Storage.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new InsufficientStorageError("Operation failed", { code: "InsufficientStorageError" });
 * ```
 */
export class InsufficientStorageError extends KitHttpError {
    /**
     * Creates a new instance of the InsufficientStorageError class.
     * @param {string} [message] - The error message. Defaults to "Insufficient Storage" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_507 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_507)),
            details,
            ...args
        );
        nameError(
            this,
            "InsufficientStorageError",
            InsufficientStorageError,
            new.target
        );
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 508, Loop Detected.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new LoopDetectedError("Operation failed", { code: "LoopDetectedError" });
 * ```
 */
export class LoopDetectedError extends KitHttpError {
    /**
     * Creates a new instance of the LoopDetectedError class.
     * @param {string} [message] - The error message. Defaults to "Loop Detected" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_508 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_508)),
            details,
            ...args
        );
        nameError(this, "LoopDetectedError", LoopDetectedError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 510, Not Extended.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new NotExtendedError("Operation failed", { code: "NotExtendedError" });
 * ```
 */
export class NotExtendedError extends KitHttpError {
    /**
     * Creates a new instance of the NotExtendedError class.
     * @param {string} [message] - The error message. Defaults to "Not Extended" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_510 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_510)),
            details,
            ...args
        );
        nameError(this, "NotExtendedError", NotExtendedError, new.target);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 511, Network Authentication Required.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new NetworkAuthenticationRequiredError("Operation failed", { code: "NetworkAuthenticationRequiredError" });
 * ```
 */
export class NetworkAuthenticationRequiredError extends KitHttpError {
    /**
     * Creates a new instance of the NetworkAuthenticationRequiredError class.
     * @param {string} [message] - The error message. Defaults to "Network Authentication Required" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_511 as number,
            /* eslint-disable-next-line */
            message ??
                /* eslint-disable-next-line */
                String(getStatusDescription(STATUS_CODES.HTTP_CODE_511)),
            details,
            ...args
        );
        nameError(
            this,
            "NetworkAuthenticationRequiredError",
            NetworkAuthenticationRequiredError,
            new.target
        );
    }
}
