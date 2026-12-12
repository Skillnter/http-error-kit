import {
    KitHttpError,
    KitHttpErrorConfig,
    problemDetailsFormatter,
    rfcProblemDetailsFormatter,
    legacyProblemDetailsFormatter,
    IRfcProblemDetails,
    IProblemDetails,
    IProblemDetailsOptions,
    isKitHttpError,
    isKitError,
} from "./http.error";
import { KitGeneralError, isKitGeneralError } from "./general.error";
import { IKitError } from "./interfaces/kit-error.interface";
import { KitDynamicError } from "./classes/kit-dynamic-error.class";
import { serializeKitError } from "./lib/serialize-kit-error.lib";
import { ISerializeKitErrorOptions } from "./interfaces/serialize-kit-error-options.interface";
import { ISerializedKitError } from "./interfaces/serialized-kit-error.interface";
import { CODES as STATUS_CODES } from "http-response-status-code";

/**
 * An error with status code 400, Bad Request. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new BadRequestError("Operation failed", { code: "BadRequestError" });
 * ```
 */
export class BadRequestError extends KitDynamicError {
    /**
     * Creates a new instance of the BadRequestError class.
     * @param {string} message - The error message. Defaults to "Bad Request" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_400,
            "BadRequestError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 401, Unauthorized. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new UnauthorizedError("Operation failed", { code: "UnauthorizedError" });
 * ```
 */
export class UnauthorizedError extends KitDynamicError {
    /**
     * Creates a new instance of the UnauthorizedError class.
     * @param {string} message - The error message. Defaults to "Unauthorized" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_401,
            "UnauthorizedError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 402, Payment Required. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new PaymentRequiredError("Operation failed", { code: "PaymentRequiredError" });
 * ```
 */
export class PaymentRequiredError extends KitDynamicError {
    /**
     * Creates a new instance of the PaymentRequiredError class.
     * @param {string} message - The error message. Defaults to "Payment Required" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_402,
            "PaymentRequiredError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 403, Forbidden. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new ForbiddenError("Operation failed", { code: "ForbiddenError" });
 * ```
 */
export class ForbiddenError extends KitDynamicError {
    /**
     * Creates a new instance of the ForbiddenError class.
     * @param {string} message - The error message. Defaults to "Forbidden" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_403,
            "ForbiddenError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 404, Not Found. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new NotFoundError("Operation failed", { code: "NotFoundError" });
 * ```
 */
export class NotFoundError extends KitDynamicError {
    /**
     * Creates a new instance of the NotFoundError class.
     * @param {string} message - The error message. Defaults to "Not Found" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_404,
            "NotFoundError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 405, Method Not Allowed. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new MethodNotAllowedError("Operation failed", { code: "MethodNotAllowedError" });
 * ```
 */
export class MethodNotAllowedError extends KitDynamicError {
    /**
     * Creates a new instance of the MethodNotAllowedError class.
     * @param {string} message - The error message. Defaults to "Method Not Allowed" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_405,
            "MethodNotAllowedError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 406, Not Acceptable. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new NotAcceptableError("Operation failed", { code: "NotAcceptableError" });
 * ```
 */
export class NotAcceptableError extends KitDynamicError {
    /**
     * Creates a new instance of the NotAcceptableError class.
     * @param {string} message - The error message. Defaults to "Not Acceptable" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_406,
            "NotAcceptableError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 407, Proxy Authentication Required. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new ProxyAuthenticationRequiredError("Operation failed", { code: "ProxyAuthenticationRequiredError" });
 * ```
 */
export class ProxyAuthenticationRequiredError extends KitDynamicError {
    /**
     * Creates a new instance of the ProxyAuthenticationRequiredError class.
     * @param {string} message - The error message. Defaults to "Proxy Authentication Required" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_407,
            "ProxyAuthenticationRequiredError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 408, Request Timeout. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new RequestTimeoutError("Operation failed", { code: "RequestTimeoutError" });
 * ```
 */
export class RequestTimeoutError extends KitDynamicError {
    /**
     * Creates a new instance of the RequestTimeoutError class.
     * @param {string} message - The error message. Defaults to "Request Timeout" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_408,
            "RequestTimeoutError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 409, Conflict. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new ConflictError("Operation failed", { code: "ConflictError" });
 * ```
 */
export class ConflictError extends KitDynamicError {
    /**
     * Creates a new instance of the ConflictError class.
     * @param {string} message - The error message. Defaults to "Conflict" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_409,
            "ConflictError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 410, Gone. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new GoneError("Operation failed", { code: "GoneError" });
 * ```
 */
export class GoneError extends KitDynamicError {
    /**
     * Creates a new instance of the GoneError class.
     * @param {string} message - The error message. Defaults to "Gone" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(STATUS_CODES.HTTP_CODE_410, "GoneError", message, details, args);
    }
}

/**
 * An error with status code 411, Length Required. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new LengthRequiredError("Operation failed", { code: "LengthRequiredError" });
 * ```
 */
export class LengthRequiredError extends KitDynamicError {
    /**
     * Creates a new instance of the LengthRequiredError class.
     * @param {string} message - The error message. Defaults to "Length Required" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_411,
            "LengthRequiredError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 412, Precondition Failed. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new PreconditionFailedError("Operation failed", { code: "PreconditionFailedError" });
 * ```
 */
export class PreconditionFailedError extends KitDynamicError {
    /**
     * Creates a new instance of the PreconditionFailedError class.
     * @param {string} message - The error message. Defaults to "Precondition Failed" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_412,
            "PreconditionFailedError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 413, Content Too Large. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new ContentTooLargeError("Operation failed", { code: "ContentTooLargeError" });
 * ```
 */
export class ContentTooLargeError extends KitDynamicError {
    /**
     * Creates a new instance of the ContentTooLargeError class.
     * @param {string} message - The error message. Defaults to "Content Too Large" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_413,
            "ContentTooLargeError",
            message,
            details,
            args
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
 * An error with status code 414, URI Too Long. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new UriTooLongError("Operation failed", { code: "UriTooLongError" });
 * ```
 */
export class UriTooLongError extends KitDynamicError {
    /**
     * Creates a new instance of the UriTooLongError class.
     * @param {string} message - The error message. Defaults to "URI Too Long" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_414,
            "UriTooLongError",
            message,
            details,
            args
        );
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
 * An error with status code 415, Unsupported Media Type. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new UnsupportedMediaTypeError("Operation failed", { code: "UnsupportedMediaTypeError" });
 * ```
 */
export class UnsupportedMediaTypeError extends KitDynamicError {
    /**
     * Creates a new instance of the UnsupportedMediaTypeError class.
     * @param {string} message - The error message. Defaults to "Unsupported Media Type" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_415,
            "UnsupportedMediaTypeError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 416, Range Not Satisfiable. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new RangeNotSatisfiableError("Operation failed", { code: "RangeNotSatisfiableError" });
 * ```
 */
export class RangeNotSatisfiableError extends KitDynamicError {
    /**
     * Creates a new instance of the RangeNotSatisfiableError class.
     * @param {string} message - The error message. Defaults to "Range Not Satisfiable" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_416,
            "RangeNotSatisfiableError",
            message,
            details,
            args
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
 * An error with status code 417, Expectation Failed. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new ExpectationFailedError("Operation failed", { code: "ExpectationFailedError" });
 * ```
 */
export class ExpectationFailedError extends KitDynamicError {
    /**
     * Creates a new instance of the ExpectationFailedError class.
     * @param {string} message - The error message. Defaults to "Expectation Failed" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_417,
            "ExpectationFailedError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 418, I'm a teapot. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new ImATeapotError("Operation failed", { code: "ImATeapotError" });
 * ```
 */
export class ImATeapotError extends KitDynamicError {
    /**
     * Creates a new instance of the ImATeapotError class.
     * @param {string} message - The error message. Defaults to "I'm a teapot" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_418,
            "ImATeapotError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 419, Insufficient Space on Resource. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new InsufficientSpaceOnResourceError("Operation failed", { code: "InsufficientSpaceOnResourceError" });
 * ```
 */
export class InsufficientSpaceOnResourceError extends KitDynamicError {
    /**
     * Creates a new instance of the InsufficientSpaceOnResourceError class.
     * @param {string} message - The error message. Defaults to "Insufficient Space on Resource" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_419,
            "InsufficientSpaceOnResourceError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 420, Method Failure. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new MethodFailureError("Operation failed", { code: "MethodFailureError" });
 * ```
 */
export class MethodFailureError extends KitDynamicError {
    /**
     * Creates a new instance of the MethodFailureError class.
     * @param {string} message - The error message. Defaults to "Method Failure" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_420,
            "MethodFailureError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 421, Misdirected Request. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new MisdirectedRequestError("Operation failed", { code: "MisdirectedRequestError" });
 * ```
 */
export class MisdirectedRequestError extends KitDynamicError {
    /**
     * Creates a new instance of the MisdirectedRequestError class.
     * @param {string} message - The error message. Defaults to "Misdirected Request" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_421,
            "MisdirectedRequestError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 422, Unprocessable Content. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new UnprocessableContentError("Operation failed", { code: "UnprocessableContentError" });
 * ```
 */
export class UnprocessableContentError extends KitDynamicError {
    /**
     * Creates a new instance of the UnprocessableContentError class.
     * @param {string} message - The error message. Defaults to "Unprocessable Content" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_422,
            "UnprocessableContentError",
            message,
            details,
            args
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
 * An error with status code 423, Locked. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new LockedError("Operation failed", { code: "LockedError" });
 * ```
 */
export class LockedError extends KitDynamicError {
    /**
     * Creates a new instance of the LockedError class.
     * @param {string} message - The error message. Defaults to "Locked" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_423,
            "LockedError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 424, Failed Dependency. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new FailedDependencyError("Operation failed", { code: "FailedDependencyError" });
 * ```
 */
export class FailedDependencyError extends KitDynamicError {
    /**
     * Creates a new instance of the FailedDependencyError class.
     * @param {string} message - The error message. Defaults to "Failed Dependency" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_424,
            "FailedDependencyError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 425, Too Early. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new TooEarlyError("Operation failed", { code: "TooEarlyError" });
 * ```
 */
export class TooEarlyError extends KitDynamicError {
    /**
     * Creates a new instance of the TooEarlyError class.
     * @param {string} message - The error message. Defaults to "Too Early" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_425,
            "TooEarlyError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 426, Upgrade Required. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new UpgradeRequiredError("Operation failed", { code: "UpgradeRequiredError" });
 * ```
 */
export class UpgradeRequiredError extends KitDynamicError {
    /**
     * Creates a new instance of the UpgradeRequiredError class.
     * @param {string} message - The error message. Defaults to "Upgrade Required" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_426,
            "UpgradeRequiredError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 428, Precondition Required. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new PreconditionRequiredError("Operation failed", { code: "PreconditionRequiredError" });
 * ```
 */
export class PreconditionRequiredError extends KitDynamicError {
    /**
     * Creates a new instance of the PreconditionRequiredError class.
     * @param {string} message - The error message. Defaults to "Precondition Required" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_428,
            "PreconditionRequiredError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 429, Too Many Requests. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new TooManyRequestsError("Operation failed", { code: "TooManyRequestsError" });
 * ```
 */
export class TooManyRequestsError extends KitDynamicError {
    /**
     * Creates a new instance of the TooManyRequestsError class.
     * @param {string} message - The error message. Defaults to "Too Many Requests" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_429,
            "TooManyRequestsError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 431, Request Header Fields Too Large. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new RequestHeaderFieldsTooLargeError("Operation failed", { code: "RequestHeaderFieldsTooLargeError" });
 * ```
 */
export class RequestHeaderFieldsTooLargeError extends KitDynamicError {
    /**
     * Creates a new instance of the RequestHeaderFieldsTooLargeError class.
     * @param {string} message - The error message. Defaults to "Request Header Fields Too Large" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_431,
            "RequestHeaderFieldsTooLargeError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 451, Unavailable For Legal Reasons. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new UnavailableForLegalReasonsError("Operation failed", { code: "UnavailableForLegalReasonsError" });
 * ```
 */
export class UnavailableForLegalReasonsError extends KitDynamicError {
    /**
     * Creates a new instance of the UnavailableForLegalReasonsError class.
     * @param {string} message - The error message. Defaults to "Unavailable For Legal Reasons" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_451,
            "UnavailableForLegalReasonsError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 500, Internal Server Error. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new InternalServerError("Operation failed", { code: "InternalServerError" });
 * ```
 */
export class InternalServerError extends KitDynamicError {
    /**
     * Creates a new instance of the InternalServerError class.
     * @param {string} message - The error message. Defaults to "Internal Server Error" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_500,
            "InternalServerError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 501, Not Implemented. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new NotImplementedError("Operation failed", { code: "NotImplementedError" });
 * ```
 */
export class NotImplementedError extends KitDynamicError {
    /**
     * Creates a new instance of the NotImplementedError class.
     * @param {string} message - The error message. Defaults to "Not Implemented" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_501,
            "NotImplementedError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 502, Bad Gateway. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new BadGatewayError("Operation failed", { code: "BadGatewayError" });
 * ```
 */
export class BadGatewayError extends KitDynamicError {
    /**
     * Creates a new instance of the BadGatewayError class.
     * @param {string} message - The error message. Defaults to "Bad Gateway" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_502,
            "BadGatewayError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 503, Service Unavailable. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new ServiceUnavailableError("Operation failed", { code: "ServiceUnavailableError" });
 * ```
 */
export class ServiceUnavailableError extends KitDynamicError {
    /**
     * Creates a new instance of the ServiceUnavailableError class.
     * @param {string} message - The error message. Defaults to "Service Unavailable" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_503,
            "ServiceUnavailableError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 504, Gateway Timeout. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new GatewayTimeoutError("Operation failed", { code: "GatewayTimeoutError" });
 * ```
 */
export class GatewayTimeoutError extends KitDynamicError {
    /**
     * Creates a new instance of the GatewayTimeoutError class.
     * @param {string} message - The error message. Defaults to "Gateway Timeout" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_504,
            "GatewayTimeoutError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 505, HTTP Version Not Supported. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new HttpVersionNotSupportedError("Operation failed", { code: "HttpVersionNotSupportedError" });
 * ```
 */
export class HttpVersionNotSupportedError extends KitDynamicError {
    /**
     * Creates a new instance of the HttpVersionNotSupportedError class.
     * @param {string} message - The error message. Defaults to "HTTP Version Not Supported" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_505,
            "HttpVersionNotSupportedError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 506, Variant Also Negotiates. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new VariantAlsoNegotiatesError("Operation failed", { code: "VariantAlsoNegotiatesError" });
 * ```
 */
export class VariantAlsoNegotiatesError extends KitDynamicError {
    /**
     * Creates a new instance of the VariantAlsoNegotiatesError class.
     * @param {string} message - The error message. Defaults to "Variant Also Negotiates" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_506,
            "VariantAlsoNegotiatesError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 507, Insufficient Storage. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new InsufficientStorageError("Operation failed", { code: "InsufficientStorageError" });
 * ```
 */
export class InsufficientStorageError extends KitDynamicError {
    /**
     * Creates a new instance of the InsufficientStorageError class.
     * @param {string} message - The error message. Defaults to "Insufficient Storage" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_507,
            "InsufficientStorageError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 508, Loop Detected. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new LoopDetectedError("Operation failed", { code: "LoopDetectedError" });
 * ```
 */
export class LoopDetectedError extends KitDynamicError {
    /**
     * Creates a new instance of the LoopDetectedError class.
     * @param {string} message - The error message. Defaults to "Loop Detected" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_508,
            "LoopDetectedError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 510, Not Extended. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new NotExtendedError("Operation failed", { code: "NotExtendedError" });
 * ```
 */
export class NotExtendedError extends KitDynamicError {
    /**
     * Creates a new instance of the NotExtendedError class.
     * @param {string} message - The error message. Defaults to "Not Extended" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_510,
            "NotExtendedError",
            message,
            details,
            args
        );
    }
}

/**
 * An error with status code 511, Network Authentication Required. A KitGeneralError, or a KitHttpError
 * when a global formatter is configured at the time it is created.
 *
 * @example
 * ```typescript
 * throw new NetworkAuthenticationRequiredError("Operation failed", { code: "NetworkAuthenticationRequiredError" });
 * ```
 */
export class NetworkAuthenticationRequiredError extends KitDynamicError {
    /**
     * Creates a new instance of the NetworkAuthenticationRequiredError class.
     * @param {string} message - The error message. Defaults to "Network Authentication Required" if not provided.
     * @param {any} [details] - Additional error details.
     * @param {...any} args - Additional arguments to pass to the formatter function.
     */
    constructor(message?: string, details?: unknown, ...args: unknown[]) {
        super(
            STATUS_CODES.HTTP_CODE_511,
            "NetworkAuthenticationRequiredError",
            message,
            details,
            args
        );
    }
}

export {
    KitGeneralError,
    KitHttpError,
    KitHttpErrorConfig,
    problemDetailsFormatter,
    rfcProblemDetailsFormatter,
    legacyProblemDetailsFormatter,
    IRfcProblemDetails,
    IProblemDetails,
    IProblemDetailsOptions,
    isKitHttpError,
    isKitGeneralError,
    isKitError,
    IKitError,
    serializeKitError,
    ISerializeKitErrorOptions,
    ISerializedKitError,
};
