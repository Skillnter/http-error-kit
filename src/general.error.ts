import {
    CODES as STATUS_CODES,
    getStatusDescription,
} from "http-response-status-code";
import { IRawInput } from "./interfaces/input.interface";
import { KIT_ERROR_BRAND } from "./constants/kit-error-brand.constant";
import { acceptDynamicKind, kitErrorKind } from "./utils/kit-brand.util";
import { nameError } from "./utils/error-name.util";
import { toFetchResponse } from "./utils/fetch-response.util";

/**
 * Represents a general error with a status code, message, and optional details.
 * @extends {Error}
 *
 * @example
 * ```typescript
 * throw new KitGeneralError(400, "Bad Request", { field: "email" });
 * ```
 */
export class KitGeneralError extends Error {
    /**
     * The HTTP status code associated with the error.
     * @type {number}
     */
    statusCode: number;

    /**
     * A human-readable error message.
     * @type {string}
     */
    message: string;

    /**
     * Additional details about the error, if any.
     * @type {*}
     */
    details: unknown;

    /**
     * HTTP response headers associated with this error (e.g. WWW-Authenticate, Retry-After).
     * @type {Record<string, string> | undefined}
     */
    headers?: Record<string, string>;

    /**
     * The raw input data associated with this instance.
     * @private
     * @type {IRawInput}
     */
    private rawInputs: IRawInput;

    /**
     * Brand shared by every build and copy of http-error-kit, so `isKitGeneralError()`
     * recognises this error even where `instanceof KitGeneralError` fails (an error
     * created by the ES module build and checked by the CommonJS build, or the reverse).
     * @internal
     */
    get [KIT_ERROR_BRAND](): "general" {
        return "general";
    }

    /**
     * Initializes a new instance of the KitGeneralError class.
     * @param {number} statusCode - The HTTP status code associated with the error.
     * @param {string} message - A human-readable error message.
     * @param {*} details - Additional details about the error, if any.
     */
    constructor(statusCode: number, message: string, details?: unknown) {
        /* istanbul ignore next */
        super(message);
        this.statusCode = statusCode;
        this.message = String(message);
        this.details = details;
        this.rawInputs = { statusCode, message, details, args: [] };
        Object.setPrototypeOf(this, new.target.prototype);
        nameError(this, "KitGeneralError", KitGeneralError, new.target);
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
     * @returns {{statusCode: number, message: string, details: unknown}} A JSON-compatible object representation of this instance.
     */
    toJSON() {
        return {
            statusCode: this.statusCode,
            message: this.message,
            details: this.details,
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
            this.statusCode,
            this.headers,
            init
        );
    }
}

// Root-class errors (`new NotFoundError()` from "http-error-kit") created while no
// global formatter is set are KitGeneralError-based too: `instanceof KitGeneralError`
// is true for them, as in 1.x.
acceptDynamicKind(KitGeneralError, "general");

/**
 * Type guard that checks if an unknown value is a KitGeneralError.
 * Works across the ES module and CommonJS builds and across copies of this package:
 * it checks the shared brand, and falls back to the shape of errors created by 1.x.
 *
 * @param {unknown} error - The value to check.
 * @returns {boolean} True if the error is a KitGeneralError, false otherwise.
 *
 * @example
 * ```typescript
 * import { isKitGeneralError } from "http-error-kit/generic";
 *
 * if (isKitGeneralError(err)) {
 *     console.log(err.statusCode, err.toJSON());
 * }
 * ```
 */
export const isKitGeneralError = (error: unknown): error is KitGeneralError => {
    // A branded error (2.x, from any build or copy) is decided by its brand alone.
    const kind = kitErrorKind(error);
    if (kind !== undefined) {
        return kind === "general";
    }
    // Unbranded: this copy's classes, or the shape of an error created by 1.x.
    return (
        error instanceof KitGeneralError ||
        (error instanceof Error &&
            typeof (error as KitGeneralError).getInputs === "function" &&
            typeof (error as KitGeneralError).toJSON === "function" &&
            !("setFormatter" in error) &&
            typeof (error as KitGeneralError).statusCode === "number")
    );
};

/**
 * Creates a new instance of the KitGeneralError class with a status code of 400, Bad Request.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new BadRequestError("Operation failed", { code: "BadRequestError" });
 * ```
 */
export class BadRequestError extends KitGeneralError {
    /**
     * Initializes a new instance of the BadRequestError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 400.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_400));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_400 as number,
            message,
            details
        );
        nameError(this, "BadRequestError", BadRequestError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 401, Unauthorized.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new UnauthorizedError("Operation failed", { code: "UnauthorizedError" });
 * ```
 */
export class UnauthorizedError extends KitGeneralError {
    /**
     * Initializes a new instance of the UnauthorizedError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 401.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_401));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_401 as number,
            message,
            details
        );
        nameError(this, "UnauthorizedError", UnauthorizedError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 402, Payment Required.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new PaymentRequiredError("Operation failed", { code: "PaymentRequiredError" });
 * ```
 */
export class PaymentRequiredError extends KitGeneralError {
    /**
     * Initializes a new instance of the PaymentRequiredError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 402.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_402));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_402 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 403, Forbidden.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new ForbiddenError("Operation failed", { code: "ForbiddenError" });
 * ```
 */
export class ForbiddenError extends KitGeneralError {
    /**
     * Initializes a new instance of the ForbiddenError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 403.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_403));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_403 as number,
            message,
            details
        );
        nameError(this, "ForbiddenError", ForbiddenError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 404, Not Found.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new NotFoundError("Operation failed", { code: "NotFoundError" });
 * ```
 */
export class NotFoundError extends KitGeneralError {
    /**
     * Initializes a new instance of the NotFoundError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 404.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_404));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_404 as number,
            message,
            details
        );
        nameError(this, "NotFoundError", NotFoundError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 405, Method Not Allowed.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new MethodNotAllowedError("Operation failed", { code: "MethodNotAllowedError" });
 * ```
 */
export class MethodNotAllowedError extends KitGeneralError {
    /**
     * Initializes a new instance of the MethodNotAllowedError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 405.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_405));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_405 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 406, Not Acceptable.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new NotAcceptableError("Operation failed", { code: "NotAcceptableError" });
 * ```
 */
export class NotAcceptableError extends KitGeneralError {
    /**
     * Initializes a new instance of the NotAcceptableError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 406.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_406));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_406 as number,
            message,
            details
        );
        nameError(this, "NotAcceptableError", NotAcceptableError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 407, Proxy Authentication Required.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new ProxyAuthenticationRequiredError("Operation failed", { code: "ProxyAuthenticationRequiredError" });
 * ```
 */
export class ProxyAuthenticationRequiredError extends KitGeneralError {
    /**
     * Initializes a new instance of the ProxyAuthenticationRequiredError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 407.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_407));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_407 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 408, Request Timeout.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new RequestTimeoutError("Operation failed", { code: "RequestTimeoutError" });
 * ```
 */
export class RequestTimeoutError extends KitGeneralError {
    /**
     * Initializes a new instance of the RequestTimeoutError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 408.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_408));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_408 as number,
            message,
            details
        );
        nameError(this, "RequestTimeoutError", RequestTimeoutError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 409, Conflict.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new ConflictError("Operation failed", { code: "ConflictError" });
 * ```
 */
export class ConflictError extends KitGeneralError {
    /**
     * Initializes a new instance of the ConflictError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 409.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_409));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_409 as number,
            message,
            details
        );
        nameError(this, "ConflictError", ConflictError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 410, Gone.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new GoneError("Operation failed", { code: "GoneError" });
 * ```
 */
export class GoneError extends KitGeneralError {
    /**
     * Initializes a new instance of the GoneError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 410.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_410));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_410 as number,
            message,
            details
        );
        nameError(this, "GoneError", GoneError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 411, Length Required.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new LengthRequiredError("Operation failed", { code: "LengthRequiredError" });
 * ```
 */
export class LengthRequiredError extends KitGeneralError {
    /**
     * Initializes a new instance of the LengthRequiredError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 411.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_411));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_411 as number,
            message,
            details
        );
        nameError(this, "LengthRequiredError", LengthRequiredError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 412, Precondition Failed.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new PreconditionFailedError("Operation failed", { code: "PreconditionFailedError" });
 * ```
 */
export class PreconditionFailedError extends KitGeneralError {
    /**
     * Initializes a new instance of the PreconditionFailedError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 412.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_412));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_412 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 413, Content Too Large.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new ContentTooLargeError("Operation failed", { code: "ContentTooLargeError" });
 * ```
 */
export class ContentTooLargeError extends KitGeneralError {
    /**
     * Initializes a new instance of the ContentTooLargeError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 413.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_413));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_413 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 414, URI Too Long.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new UriTooLongError("Operation failed", { code: "UriTooLongError" });
 * ```
 */
export class UriTooLongError extends KitGeneralError {
    /**
     * Initializes a new instance of the UriTooLongError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 414.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_414));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_414 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 415, Unsupported Media Type.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new UnsupportedMediaTypeError("Operation failed", { code: "UnsupportedMediaTypeError" });
 * ```
 */
export class UnsupportedMediaTypeError extends KitGeneralError {
    /**
     * Initializes a new instance of the UnsupportedMediaTypeError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 415.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_415));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_415 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 416, Range Not Satisfiable.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new RangeNotSatisfiableError("Operation failed", { code: "RangeNotSatisfiableError" });
 * ```
 */
export class RangeNotSatisfiableError extends KitGeneralError {
    /**
     * Initializes a new instance of the RangeNotSatisfiableError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 416.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_416));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_416 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 417, Expectation Failed.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new ExpectationFailedError("Operation failed", { code: "ExpectationFailedError" });
 * ```
 */
export class ExpectationFailedError extends KitGeneralError {
    /**
     * Initializes a new instance of the ExpectationFailedError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 417.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_417));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_417 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 418, I'm a teapot.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new ImATeapotError("Operation failed", { code: "ImATeapotError" });
 * ```
 */
export class ImATeapotError extends KitGeneralError {
    /**
     * Initializes a new instance of the ImATeapotError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 418.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_418));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_418 as number,
            message,
            details
        );
        nameError(this, "ImATeapotError", ImATeapotError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 419, Insufficient Space on Resource.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new InsufficientSpaceOnResourceError("Operation failed", { code: "InsufficientSpaceOnResourceError" });
 * ```
 */
export class InsufficientSpaceOnResourceError extends KitGeneralError {
    /**
     * Initializes a new instance of the InsufficientSpaceOnResourceError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 419.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_419));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_419 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 420, Method Failure.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new MethodFailureError("Operation failed", { code: "MethodFailureError" });
 * ```
 */
export class MethodFailureError extends KitGeneralError {
    /**
     * Initializes a new instance of the MethodFailureError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 420.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_420));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_420 as number,
            message,
            details
        );
        nameError(this, "MethodFailureError", MethodFailureError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 421, Misdirected Request.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new MisdirectedRequestError("Operation failed", { code: "MisdirectedRequestError" });
 * ```
 */
export class MisdirectedRequestError extends KitGeneralError {
    /**
     * Initializes a new instance of the MisdirectedRequestError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 421.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_421));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_421 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 422, Unprocessable Content.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new UnprocessableContentError("Operation failed", { code: "UnprocessableContentError" });
 * ```
 */
export class UnprocessableContentError extends KitGeneralError {
    /**
     * Initializes a new instance of the UnprocessableContentError class.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 422.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_422));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_422 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 423, Locked.
 * @extends KitGeneralError
 *
 * @example
 * ```typescript
 * throw new LockedError("Operation failed", { code: "LockedError" });
 * ```
 */
export class LockedError extends KitGeneralError {
    /**
     * Initializes a new LockedError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 423.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_423));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_423 as number,
            message,
            details
        );
        nameError(this, "LockedError", LockedError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 424, Failed Dependency.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new FailedDependencyError("Operation failed", { code: "FailedDependencyError" });
 * ```
 */
export class FailedDependencyError extends KitGeneralError {
    /**
     * Initializes a new FailedDependencyError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 424.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_424));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_424 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 425, Too Early.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new TooEarlyError("Operation failed", { code: "TooEarlyError" });
 * ```
 */
export class TooEarlyError extends KitGeneralError {
    /**
     * Initializes a new TooEarlyError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 425.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_425));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_425 as number,
            message,
            details
        );
        nameError(this, "TooEarlyError", TooEarlyError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 426, Upgrade Required.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new UpgradeRequiredError("Operation failed", { code: "UpgradeRequiredError" });
 * ```
 */
export class UpgradeRequiredError extends KitGeneralError {
    /**
     * Initializes a new UpgradeRequiredError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 426.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_426));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_426 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 428, Precondition Required.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new PreconditionRequiredError("Operation failed", { code: "PreconditionRequiredError" });
 * ```
 */
export class PreconditionRequiredError extends KitGeneralError {
    /**
     * Initializes a new PreconditionRequiredError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 428.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_428));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_428 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 429, Too Many Requests.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new TooManyRequestsError("Operation failed", { code: "TooManyRequestsError" });
 * ```
 */
export class TooManyRequestsError extends KitGeneralError {
    /**
     * Initializes a new TooManyRequestsError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 429.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_429));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_429 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 431, Request Header Fields Too Large.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new RequestHeaderFieldsTooLargeError("Operation failed", { code: "RequestHeaderFieldsTooLargeError" });
 * ```
 */
export class RequestHeaderFieldsTooLargeError extends KitGeneralError {
    /**
     * Initializes a new RequestHeaderFieldsTooLargeError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 431.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_431));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_431 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 451, Unavailable For Legal Reasons.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new UnavailableForLegalReasonsError("Operation failed", { code: "UnavailableForLegalReasonsError" });
 * ```
 */
export class UnavailableForLegalReasonsError extends KitGeneralError {
    /**
     * Initializes a new UnavailableForLegalReasonsError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 451.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_451));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_451 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 500, Internal Server Error.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new InternalServerError("Operation failed", { code: "InternalServerError" });
 * ```
 */
export class InternalServerError extends KitGeneralError {
    /**
     * Initializes a new InternalServerErrorError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 500.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_500));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_500 as number,
            message,
            details
        );
        nameError(this, "InternalServerError", InternalServerError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 501, Not Implemented.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new NotImplementedError("Operation failed", { code: "NotImplementedError" });
 * ```
 */
export class NotImplementedError extends KitGeneralError {
    /**
     * Initializes a new NotImplementedError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 501.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_501));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_501 as number,
            message,
            details
        );
        nameError(this, "NotImplementedError", NotImplementedError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 502, Bad Gateway.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new BadGatewayError("Operation failed", { code: "BadGatewayError" });
 * ```
 */
export class BadGatewayError extends KitGeneralError {
    /**
     * Initializes a new BadGatewayError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 502.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_502));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_502 as number,
            message,
            details
        );
        nameError(this, "BadGatewayError", BadGatewayError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 503, Service Unavailable.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new ServiceUnavailableError("Operation failed", { code: "ServiceUnavailableError" });
 * ```
 */
export class ServiceUnavailableError extends KitGeneralError {
    /**
     * Initializes a new ServiceUnavailableError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 503.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_503));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_503 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 504, Gateway Timeout.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new GatewayTimeoutError("Operation failed", { code: "GatewayTimeoutError" });
 * ```
 */
export class GatewayTimeoutError extends KitGeneralError {
    /**
     * Initializes a new GatewayTimeoutError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 504.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_504));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_504 as number,
            message,
            details
        );
        nameError(this, "GatewayTimeoutError", GatewayTimeoutError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 505, HTTP Version Not Supported.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new HttpVersionNotSupportedError("Operation failed", { code: "HttpVersionNotSupportedError" });
 * ```
 */
export class HttpVersionNotSupportedError extends KitGeneralError {
    /**
     * Initializes a new HttpVersionNotSupportedError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 505.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_505));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_505 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 506, Variant Also Negotiates.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new VariantAlsoNegotiatesError("Operation failed", { code: "VariantAlsoNegotiatesError" });
 * ```
 */
export class VariantAlsoNegotiatesError extends KitGeneralError {
    /**
     * Initializes a new VariantAlsoNegotiatesError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 506.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_506));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_506 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 507, Insufficient Storage.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new InsufficientStorageError("Operation failed", { code: "InsufficientStorageError" });
 * ```
 */
export class InsufficientStorageError extends KitGeneralError {
    /**
     * Initializes a new InsufficientStorageError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 507.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_507));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_507 as number,
            message,
            details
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
 * Creates a new instance of the KitGeneralError class with a status code of 508, Loop Detected.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new LoopDetectedError("Operation failed", { code: "LoopDetectedError" });
 * ```
 */
export class LoopDetectedError extends KitGeneralError {
    /**
     * Initializes a new LoopDetectedError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 508.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_508));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_508 as number,
            message,
            details
        );
        nameError(this, "LoopDetectedError", LoopDetectedError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 510, Not Extended.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new NotExtendedError("Operation failed", { code: "NotExtendedError" });
 * ```
 */
export class NotExtendedError extends KitGeneralError {
    /**
     * Initializes a new NotExtendedError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 510.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_510));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_510 as number,
            message,
            details
        );
        nameError(this, "NotExtendedError", NotExtendedError, new.target);
    }
}

/**
 * Creates a new instance of the KitGeneralError class with a status code of 511, Network Authentication Required.
 * @extends {KitGeneralError}
 *
 * @example
 * ```typescript
 * throw new NetworkAuthenticationRequiredError("Operation failed", { code: "NetworkAuthenticationRequiredError" });
 * ```
 */
export class NetworkAuthenticationRequiredError extends KitGeneralError {
    /**
     * Initializes a new NetworkAuthenticationRequiredError instance.
     * @param {string} [message] - The error message. Defaults to the HTTP status code description for 511.
     * @param {unknown} [details] - Additional error details.
     */
    constructor(message?: string, details?: unknown) {
        /* eslint-disable-next-line */
        message =
            message ??
            /* eslint-disable-next-line */
            String(getStatusDescription(STATUS_CODES.HTTP_CODE_511));
        /* istanbul ignore next */
        super(
            /* eslint-disable-next-line */
            STATUS_CODES.HTTP_CODE_511 as number,
            message,
            details
        );
        nameError(
            this,
            "NetworkAuthenticationRequiredError",
            NetworkAuthenticationRequiredError,
            new.target
        );
    }
}
