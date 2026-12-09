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
import { KitGeneralError, isKitGeneralError } from "./general.error";

export { IRfcProblemDetails, IProblemDetails, isKitGeneralError };

/**
 * A flag indicating whether KitHttpError-based errors should be used globally.
 * When set to `true`, KitHttpError-based errors will be used; otherwise, standard errors will be used.
 * @type {boolean}
 */
let useKitHttpErrors = false;

/**
 * A constant representing the length of an empty array.
 * @constant {number}
 */
const EMPTY_ARRAY_LENGTH = 0;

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
     * The HTTP status code associated with the error.
     * @type {number}
     */
    statusCode?: number;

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
     * A default formatter function used to format error details when no instance-specific formatter is provided.
     * @type {(statusCode: number, message: string, details?: unknown, ...args: unknown[]) => unknown}
     * @private
     * @static
     */
    private static defaultFormatter?: IFormatter;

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
        const formatter = KitHttpError.defaultFormatter;
        if (formatter) {
            Object.assign(
                this,
                formatter(statusCode, message, details, ...args)
            );
        } else {
            this.statusCode = statusCode;
            this.message = message;
            this.details = details;
            if (
                /* eslint-disable-next-line */
                args &&
                Array.isArray(args) &&
                args.length > EMPTY_ARRAY_LENGTH
            ) {
                Object.assign(this, ...args);
            }
        }
        Object.setPrototypeOf(this, new.target.prototype);
    }

    /**
     * Configures a global formatter function for all instances of KitHttpError.
     * This formatter will be used to format error details unless an instance-specific formatter is provided.
     * @param {(statusCode: number, message: string, details?: unknown, ...args: unknown[]) => unknown} [formatter] - A function to format error details, which takes the status code, message, optional details, and additional arguments as parameters.
     * @returns {void} Does not return a value.
     */
    static _configureFormatter(formatter?: IFormatter): void {
        KitHttpError.defaultFormatter = formatter;
    }

    /**
     * Sets a custom formatter function for this instance, which will be used to format error details.
     * This will override any global formatter function set by `KitHttpErrorConfig.configureFormatter()`.
     * @param {IFormatter} formatter - A function to format error details, which takes the status code, message, optional details, and additional arguments as parameters.
     * @returns {this} The current instance for method chaining.
     */
    setFormatter(formatter: IFormatter): this {
        this.instanceFormatter = formatter;
        Object.assign(
            this,
            formatter(
                this.rawInputs.statusCode,
                this.rawInputs.message,
                this.rawInputs.details,
                ...this.rawInputs.args
            )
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
        const formatter =
            this.instanceFormatter ?? KitHttpError.defaultFormatter;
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
        if (typeof Response === "undefined") {
            throw new ReferenceError(
                "Response is not defined in this environment. Ensure global fetch/Response is available (Node.js 18+ or a polyfill)."
            );
        }

        const bodyData = this.toJSON();
        const body = JSON.stringify(bodyData);
        const status = this.statusCode ?? this.rawInputs.statusCode;

        const isProblemDetails =
            typeof bodyData === "object" &&
            bodyData !== null &&
            "type" in bodyData &&
            "title" in bodyData &&
            "status" in bodyData;

        const headers = new Headers();
        headers.set(
            "Content-Type",
            isProblemDetails
                ? "application/problem+json"
                : "application/json"
        );

        if (this.headers) {
            const instanceHeaders = new Headers(this.headers);
            instanceHeaders.forEach((val, key) => {
                headers.set(key, val);
            });
        }

        if (init?.headers) {
            const initHeaders = new Headers(init.headers);
            initHeaders.forEach((val, key) => {
                headers.set(key, val);
            });
        }

        return new Response(body, {
            ...init,
            status,
            headers,
        });
    }
}

/**
 * Type guard that checks if an unknown value is an instance of KitHttpError.
 * Uses both instanceof and structural check for resilience across different module realms.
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
export const isKitHttpError = (
    error: unknown
): error is KitHttpError => {
    return (
        error instanceof KitHttpError ||
        (typeof error === "object" &&
            error !== null &&
            error instanceof Error &&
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
 * Built-in formatter adhering to the RFC 7807 / RFC 9457 Problem Details standard for HTTP APIs.
 * Converts status code, message, details, and optional instance arguments into a standardized Problem Details object.
 * The `type` is the specification of the status code from the IANA HTTP Status Code Registry
 * (e.g. RFC 9110, Section 15.5.5 for `404`), or the registry itself for unregistered codes.
 *
 * @param {number} statusCode - The HTTP status code.
 * @param {string} message - A human-readable summary of the problem type.
 * @param {unknown} [details] - Detailed explanation (when string) or structured validation errors / invalid params (when object or array).
 * @param {...unknown} args - Additional arguments. If the first argument is a string, it is used as the instance URI.
 * @returns {IRfcProblemDetails} A structured RFC Problem Details object.
 *
 * @example
 * ```typescript
 * import { KitHttpErrorConfig, problemDetailsFormatter } from "http-error-kit";
 *
 * KitHttpErrorConfig.configureFormatter(problemDetailsFormatter);
 * ```
 */
export const problemDetailsFormatter: IFormatter = (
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
        useKitHttpErrors = true; // Switch to using KitHttpError-based errors globally
    }

    /**
     * Activates RFC 7807 / RFC 9457 Problem Details formatting globally for all KitHttpError instances.
     * When called, all KitHttpError instances will be formatted as Problem Details objects.
     *
     * @returns {void} Does not return a value.
     *
     * @example
     * ```typescript
     * import { KitHttpErrorConfig } from "http-error-kit";
     *
     * KitHttpErrorConfig.useProblemDetails();
     * ```
     */
    static useProblemDetails(): void {
        KitHttpErrorConfig.configureFormatter(problemDetailsFormatter);
    }

    /**
     * Alias for useProblemDetails.
     */
    static useRfcProblemDetails(): void {
        KitHttpErrorConfig.useProblemDetails();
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
        return useKitHttpErrors;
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
        useKitHttpErrors = false;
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_400).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, BadRequestError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_401).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, UnauthorizedError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_402).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, PaymentRequiredError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_403).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, ForbiddenError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_404).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, NotFoundError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_405).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, MethodNotAllowedError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_406).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, NotAcceptableError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_407).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, ProxyAuthenticationRequiredError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_408).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, RequestTimeoutError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_409).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, ConflictError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_410).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, GoneError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_411).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, LengthRequiredError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_412).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, PreconditionFailedError.prototype);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 413, Request Entity Too Large.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new RequestTooLongError("Operation failed", { code: "RequestTooLongError" });
 * ```
 */
export class RequestTooLongError extends KitHttpError {
    /**
     * Creates a new instance of the RequestTooLongError class.
     * @param {string} [message] - The error message. Defaults to "Request Entity Too Large" if not provided.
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_413).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, RequestTooLongError.prototype);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 414, Request-URI Too Long.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new RequestUriTooLongError("Operation failed", { code: "RequestUriTooLongError" });
 * ```
 */
export class RequestUriTooLongError extends KitHttpError {
    /**
     * Creates a new instance of the RequestUriTooLongError class.
     * @param {string} [message] - The error message. Defaults to "Request-URI Too Long" if not provided.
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_414).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, RequestUriTooLongError.prototype);
    }
}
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_415).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, UnsupportedMediaTypeError.prototype);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 416, Requested Range Not Satisfiable.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new RequestedRangeNotSatisfiableError("Operation failed", { code: "RequestedRangeNotSatisfiableError" });
 * ```
 */
export class RequestedRangeNotSatisfiableError extends KitHttpError {
    /**
     * Creates a new instance of the RequestedRangeNotSatisfiableError class.
     * @param {string} [message] - The error message. Defaults to "Requested Range Not Satisfiable" if not provided.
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_416).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(
            this,
            RequestedRangeNotSatisfiableError.prototype
        );
    }
}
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_417).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, ExpectationFailedError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_418).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, ImATeapotError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_419).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, InsufficientSpaceOnResourceError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_420).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, MethodFailureError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_421).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, MisdirectedRequestError.prototype);
    }
}
/**
 * Creates a new instance of the KitHttpError class with a status code of 422, Unprocessable Entity.
 * @extends KitHttpError
 *
 * @example
 * ```typescript
 * throw new UnprocessableEntityError("Operation failed", { code: "UnprocessableEntityError" });
 * ```
 */
export class UnprocessableEntityError extends KitHttpError {
    /**
     * Creates a new instance of the UnprocessableEntityError class.
     * @param {string} [message] - The error message. Defaults to "Unprocessable Entity" if not provided.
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_422).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, UnprocessableEntityError.prototype);
    }
}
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_423).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, LockedError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_424).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, FailedDependencyError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_425).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, TooEarlyError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_426).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, UpgradeRequiredError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_428).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, PreconditionRequiredError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_429).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, TooManyRequestsError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_431).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, RequestHeaderFieldsTooLargeError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_451).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, UnavailableForLegalReasonsError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_500).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, InternalServerError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_501).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, NotImplementedError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_502).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, BadGatewayError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_503).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, ServiceUnavailableError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_504).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, GatewayTimeoutError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_505).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, HttpVersionNotSupportedError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_506).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, VariantAlsoNegotiatesError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_507).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, InsufficientStorageError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_508).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, LoopDetectedError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_510).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(this, NotExtendedError.prototype);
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
            getStatusDescription(STATUS_CODES.HTTP_CODE_511).toString(),
            details,
            ...args
        );
        Object.setPrototypeOf(
            this,
            NetworkAuthenticationRequiredError.prototype
        );
    }
}
