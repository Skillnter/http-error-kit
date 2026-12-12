import {
    KitHttpError,
    KitHttpErrorConfig,
    problemDetailsFormatter,
    rfcProblemDetailsFormatter,
    legacyProblemDetailsFormatter,
    isKitHttpError,
    isKitGeneralError,
    isKitError,
} from "../src";
import { KitGeneralError } from "../src/general.error";
import { isKitGeneralError as isKitGeneralErrorFromHttp } from "../src/http.error";
import {
    BadRequestError,
    UnauthorizedError,
    PaymentRequiredError,
    ForbiddenError,
    NotFoundError,
    MethodNotAllowedError,
    NotAcceptableError,
    ProxyAuthenticationRequiredError,
    RequestTimeoutError,
    ConflictError,
    GoneError,
    LengthRequiredError,
    PreconditionFailedError,
    RequestTooLongError,
    RequestUriTooLongError,
    UnsupportedMediaTypeError,
    RequestedRangeNotSatisfiableError,
    ExpectationFailedError,
    ImATeapotError,
    InsufficientSpaceOnResourceError,
    MethodFailureError,
    MisdirectedRequestError,
    UnprocessableEntityError,
    LockedError,
    FailedDependencyError,
    TooEarlyError,
    UpgradeRequiredError,
    PreconditionRequiredError,
    TooManyRequestsError,
    RequestHeaderFieldsTooLargeError,
    UnavailableForLegalReasonsError,
    InternalServerError,
    NotImplementedError,
    BadGatewayError,
    ServiceUnavailableError,
    GatewayTimeoutError,
    HttpVersionNotSupportedError,
    VariantAlsoNegotiatesError,
    InsufficientStorageError,
    LoopDetectedError,
    NotExtendedError,
    NetworkAuthenticationRequiredError,
} from "../src/http.error";
import {
    CODES as STATUS_CODES,
    getStatusDescription,
} from "http-response-status-code";

describe("*** Testing BadRequestError ***", function () {
    it("Should return instance of BadRequestError which extends to KitHttpError", function () {
        const error = new BadRequestError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof BadRequestError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_400);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_400)
        );
    });
    it("Should return formatted instance of BadRequestError which extends to KitHttpError", function () {
        const error = new BadRequestError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof BadRequestError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_400);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_400)
        );
        expect(error.details).toEqual(undefined);
    });
});

describe("*** Testing UnauthorizedError ***", function () {
    it("Should return instance of UnauthorizedError which extends to KitHttpError", function () {
        const error = new UnauthorizedError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof UnauthorizedError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_401);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_401)
        );
    });
    it("Should return formatted instance of UnauthorizedError which extends to KitHttpError", function () {
        const error = new UnauthorizedError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof UnauthorizedError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_401);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_401)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing PaymentRequiredError ***", function () {
    it("Should return instance of PaymentRequiredError which extends to KitHttpError", function () {
        const error = new PaymentRequiredError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof PaymentRequiredError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_402);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_402)
        );
    });
    it("Should return formatted instance of PaymentRequiredError which extends to KitHttpError", function () {
        const error = new PaymentRequiredError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof PaymentRequiredError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_402);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_402)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing ForbiddenError ***", function () {
    it("Should return instance of ForbiddenError which extends to KitHttpError", function () {
        const error = new ForbiddenError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof ForbiddenError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_403);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_403)
        );
    });
    it("Should return formatted instance of ForbiddenError which extends to KitHttpError", function () {
        const error = new ForbiddenError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof ForbiddenError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_403);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_403)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing NotFoundError ***", function () {
    it("Should return instance of NotFoundError which extends to KitHttpError", function () {
        const error = new NotFoundError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof NotFoundError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_404);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_404)
        );
    });
    it("Should return formatted instance of NotFoundError which extends to KitHttpError", function () {
        const error = new NotFoundError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof NotFoundError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_404);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_404)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing MethodNotAllowedError ***", function () {
    it("Should return instance of MethodNotAllowedError which extends to KitHttpError", function () {
        const error = new MethodNotAllowedError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof MethodNotAllowedError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_405);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_405)
        );
    });
    it("Should return formatted instance of MethodNotAllowedError which extends to KitHttpError", function () {
        const error = new MethodNotAllowedError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof MethodNotAllowedError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_405);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_405)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing NotAcceptableError ***", function () {
    it("Should return instance of NotAcceptableError which extends to KitHttpError", function () {
        const error = new NotAcceptableError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof NotAcceptableError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_406);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_406)
        );
    });
    it("Should return formatted instance of NotAcceptableError which extends to KitHttpError", function () {
        const error = new NotAcceptableError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof NotAcceptableError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_406);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_406)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing ProxyAuthenticationRequiredError ***", function () {
    it("Should return instance of ProxyAuthenticationRequiredError which extends to KitHttpError", function () {
        const error = new ProxyAuthenticationRequiredError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof ProxyAuthenticationRequiredError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_407);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_407)
        );
    });
    it("Should return formatted instance of ProxyAuthenticationRequiredError which extends to KitHttpError", function () {
        const error = new ProxyAuthenticationRequiredError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof ProxyAuthenticationRequiredError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_407);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_407)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing RequestTimeoutError ***", function () {
    it("Should return instance of RequestTimeoutError which extends to KitHttpError", function () {
        const error = new RequestTimeoutError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof RequestTimeoutError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_408);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_408)
        );
    });
    it("Should return formatted instance of RequestTimeoutError which extends to KitHttpError", function () {
        const error = new RequestTimeoutError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof RequestTimeoutError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_408);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_408)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing ConflictError ***", function () {
    it("Should return instance of ConflictError which extends to KitHttpError", function () {
        const error = new ConflictError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof ConflictError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_409);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_409)
        );
    });
    it("Should return formatted instance of ConflictError which extends to KitHttpError", function () {
        const error = new ConflictError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof ConflictError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_409);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_409)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing GoneError ***", function () {
    it("Should return instance of GoneError which extends to KitHttpError", function () {
        const error = new GoneError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof GoneError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_410);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_410)
        );
    });
    it("Should return formatted instance of GoneError which extends to KitHttpError", function () {
        const error = new GoneError().setFormatter((statusCode, message) => ({
            code: statusCode,
            msg: message,
        }));
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof GoneError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_410);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_410)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing LengthRequiredError ***", function () {
    it("Should return instance of LengthRequiredError which extends to KitHttpError", function () {
        const error = new LengthRequiredError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof LengthRequiredError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_411);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_411)
        );
    });
    it("Should return formatted instance of LengthRequiredError which extends to KitHttpError", function () {
        const error = new LengthRequiredError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof LengthRequiredError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_411);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_411)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing PreconditionFailedError ***", function () {
    it("Should return instance of PreconditionFailedError which extends to KitHttpError", function () {
        const error = new PreconditionFailedError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof PreconditionFailedError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_412);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_412)
        );
    });
    it("Should return formatted instance of PreconditionFailedError which extends to KitHttpError", function () {
        const error = new PreconditionFailedError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof PreconditionFailedError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_412);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_412)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing RequestTooLongError ***", function () {
    it("Should return instance of RequestTooLongError which extends to KitHttpError", function () {
        const error = new RequestTooLongError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof RequestTooLongError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_413);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_413)
        );
    });
    it("Should return formatted instance of RequestTooLongError which extends to KitHttpError", function () {
        const error = new RequestTooLongError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof RequestTooLongError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_413);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_413)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing RequestUriTooLongError ***", function () {
    it("Should return instance of RequestUriTooLongError which extends to KitHttpError", function () {
        const error = new RequestUriTooLongError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof RequestUriTooLongError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_414);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_414)
        );
    });
    it("Should return formatted instance of RequestUriTooLongError which extends to KitHttpError", function () {
        const error = new RequestUriTooLongError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof RequestUriTooLongError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_414);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_414)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing UnsupportedMediaTypeError ***", function () {
    it("Should return instance of UnsupportedMediaTypeError which extends to KitHttpError", function () {
        const error = new UnsupportedMediaTypeError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof UnsupportedMediaTypeError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_415);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_415)
        );
    });
    it("Should return formatted instance of UnsupportedMediaTypeError which extends to KitHttpError", function () {
        const error = new UnsupportedMediaTypeError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof UnsupportedMediaTypeError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_415);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_415)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing RequestedRangeNotSatisfiableError ***", function () {
    it("Should return instance of RequestedRangeNotSatisfiableError which extends to KitHttpError", function () {
        const error = new RequestedRangeNotSatisfiableError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof RequestedRangeNotSatisfiableError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_416);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_416)
        );
    });
    it("Should return formatted instance of RequestedRangeNotSatisfiableError which extends to KitHttpError", function () {
        const error = new RequestedRangeNotSatisfiableError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof RequestedRangeNotSatisfiableError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_416);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_416)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing ExpectationFailedError ***", function () {
    it("Should return instance of ExpectationFailedError which extends to KitHttpError", function () {
        const error = new ExpectationFailedError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof ExpectationFailedError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_417);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_417)
        );
    });
    it("Should return formatted instance of ExpectationFailedError which extends to KitHttpError", function () {
        const error = new ExpectationFailedError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof ExpectationFailedError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_417);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_417)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing ImATeapotError ***", function () {
    it("Should return instance of ImATeapotError which extends to KitHttpError", function () {
        const error = new ImATeapotError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof ImATeapotError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_418);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_418)
        );
    });
    it("Should return formatted instance of ImATeapotError which extends to KitHttpError", function () {
        const error = new ImATeapotError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof ImATeapotError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_418);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_418)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing InsufficientSpaceOnResourceError ***", function () {
    it("Should return instance of InsufficientSpaceOnResourceError which extends to KitHttpError", function () {
        const error = new InsufficientSpaceOnResourceError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof InsufficientSpaceOnResourceError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_419);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_419)
        );
    });
    it("Should return formatted instance of InsufficientSpaceOnResourceError which extends to KitHttpError", function () {
        const error = new InsufficientSpaceOnResourceError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof InsufficientSpaceOnResourceError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_419);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_419)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing MethodFailureError ***", function () {
    it("Should return instance of MethodFailureError which extends to KitHttpError", function () {
        const error = new MethodFailureError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof MethodFailureError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_420);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_420)
        );
    });
    it("Should return formatted instance of MethodFailureError which extends to KitHttpError", function () {
        const error = new MethodFailureError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof MethodFailureError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_420);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_420)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing MisdirectedRequestError ***", function () {
    it("Should return instance of MisdirectedRequestError which extends to KitHttpError", function () {
        const error = new MisdirectedRequestError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof MisdirectedRequestError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_421);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_421)
        );
    });
    it("Should return formatted instance of MisdirectedRequestError which extends to KitHttpError", function () {
        const error = new MisdirectedRequestError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof MisdirectedRequestError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_421);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_421)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing UnprocessableEntityError ***", function () {
    it("Should return instance of UnprocessableEntityError which extends to KitHttpError", function () {
        const error = new UnprocessableEntityError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof UnprocessableEntityError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_422);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_422)
        );
    });
    it("Should return formatted instance of UnprocessableEntityError which extends to KitHttpError", function () {
        const error = new UnprocessableEntityError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof UnprocessableEntityError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_422);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_422)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing LockedError ***", function () {
    it("Should return instance of LockedError which extends to KitHttpError", function () {
        const error = new LockedError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof LockedError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_423);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_423)
        );
    });
    it("Should return formatted instance of LockedError which extends to KitHttpError", function () {
        const error = new LockedError().setFormatter((statusCode, message) => ({
            code: statusCode,
            msg: message,
        }));
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof LockedError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_423);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_423)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing FailedDependencyError ***", function () {
    it("Should return instance of FailedDependencyError which extends to KitHttpError", function () {
        const error = new FailedDependencyError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof FailedDependencyError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_424);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_424)
        );
    });
    it("Should return formatted instance of FailedDependencyError which extends to KitHttpError", function () {
        const error = new FailedDependencyError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof FailedDependencyError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_424);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_424)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing TooEarlyError ***", function () {
    it("Should return instance of TooEarlyError which extends to KitHttpError", function () {
        const error = new TooEarlyError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof TooEarlyError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_425);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_425)
        );
    });
    it("Should return formatted instance of TooEarlyError which extends to KitHttpError", function () {
        const error = new TooEarlyError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof TooEarlyError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_425);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_425)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing UpgradeRequiredError ***", function () {
    it("Should return instance of UpgradeRequiredError which extends to KitHttpError", function () {
        const error = new UpgradeRequiredError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof UpgradeRequiredError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_426);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_426)
        );
    });
    it("Should return formatted instance of UpgradeRequiredError which extends to KitHttpError", function () {
        const error = new UpgradeRequiredError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof UpgradeRequiredError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_426);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_426)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing PreconditionRequiredError ***", function () {
    it("Should return instance of PreconditionRequiredError which extends to KitHttpError", function () {
        const error = new PreconditionRequiredError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof PreconditionRequiredError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_428);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_428)
        );
    });
    it("Should return formatted instance of PreconditionRequiredError which extends to KitHttpError", function () {
        const error = new PreconditionRequiredError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof PreconditionRequiredError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_428);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_428)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing TooManyRequestsError ***", function () {
    it("Should return instance of TooManyRequestsError which extends to KitHttpError", function () {
        const error = new TooManyRequestsError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof TooManyRequestsError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_429);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_429)
        );
    });
    it("Should return formatted instance of TooManyRequestsError which extends to KitHttpError", function () {
        const error = new TooManyRequestsError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof TooManyRequestsError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_429);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_429)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing RequestHeaderFieldsTooLargeError ***", function () {
    it("Should return instance of RequestHeaderFieldsTooLargeError which extends to KitHttpError", function () {
        const error = new RequestHeaderFieldsTooLargeError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof RequestHeaderFieldsTooLargeError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_431);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_431)
        );
    });
    it("Should return formatted instance of RequestHeaderFieldsTooLargeError which extends to KitHttpError", function () {
        const error = new RequestHeaderFieldsTooLargeError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof RequestHeaderFieldsTooLargeError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_431);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_431)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing UnavailableForLegalReasonsError ***", function () {
    it("Should return instance of UnavailableForLegalReasonsError which extends to KitHttpError", function () {
        const error = new UnavailableForLegalReasonsError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof UnavailableForLegalReasonsError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_451);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_451)
        );
    });
    it("Should return formatted instance of UnavailableForLegalReasonsError which extends to KitHttpError", function () {
        const error = new UnavailableForLegalReasonsError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof UnavailableForLegalReasonsError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_451);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_451)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing InternalServerError ***", function () {
    it("Should return instance of InternalServerError which extends to KitHttpError", function () {
        const error = new InternalServerError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof InternalServerError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_500);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_500)
        );
    });
    it("Should return formatted instance of InternalServerError which extends to KitHttpError", function () {
        const error = new InternalServerError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof InternalServerError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_500);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_500)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing NotImplementedError ***", function () {
    it("Should return instance of NotImplementedError which extends to KitHttpError", function () {
        const error = new NotImplementedError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof NotImplementedError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_501);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_501)
        );
    });
    it("Should return formatted instance of NotImplementedError which extends to KitHttpError", function () {
        const error = new NotImplementedError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof NotImplementedError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_501);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_501)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing BadGatewayError ***", function () {
    it("Should return instance of BadGatewayError which extends to KitHttpError", function () {
        const error = new BadGatewayError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof BadGatewayError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_502);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_502)
        );
    });
    it("Should return formatted instance of BadGatewayError which extends to KitHttpError", function () {
        const error = new BadGatewayError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof BadGatewayError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_502);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_502)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing ServiceUnavailableError ***", function () {
    it("Should return instance of ServiceUnavailableError which extends to KitHttpError", function () {
        const error = new ServiceUnavailableError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof ServiceUnavailableError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_503);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_503)
        );
    });
    it("Should return formatted instance of ServiceUnavailableError which extends to KitHttpError", function () {
        const error = new ServiceUnavailableError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof ServiceUnavailableError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_503);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_503)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing GatewayTimeoutError ***", function () {
    it("Should return instance of GatewayTimeoutError which extends to KitHttpError", function () {
        const error = new GatewayTimeoutError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof GatewayTimeoutError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_504);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_504)
        );
    });
    it("Should return formatted instance of GatewayTimeoutError which extends to KitHttpError", function () {
        const error = new GatewayTimeoutError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof GatewayTimeoutError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_504);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_504)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing HttpVersionNotSupportedError ***", function () {
    it("Should return instance of HttpVersionNotSupportedError which extends to KitHttpError", function () {
        const error = new HttpVersionNotSupportedError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof HttpVersionNotSupportedError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_505);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_505)
        );
    });
    it("Should return formatted instance of HttpVersionNotSupportedError which extends to KitHttpError", function () {
        const error = new HttpVersionNotSupportedError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof HttpVersionNotSupportedError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_505);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_505)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing VariantAlsoNegotiatesError ***", function () {
    it("Should return instance of VariantAlsoNegotiatesError which extends to KitHttpError", function () {
        const error = new VariantAlsoNegotiatesError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof VariantAlsoNegotiatesError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_506);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_506)
        );
    });
    it("Should return formatted instance of VariantAlsoNegotiatesError which extends to KitHttpError", function () {
        const error = new VariantAlsoNegotiatesError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof VariantAlsoNegotiatesError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_506);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_506)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing InsufficientStorageError ***", function () {
    it("Should return instance of InsufficientStorageError which extends to KitHttpError", function () {
        const error = new InsufficientStorageError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof InsufficientStorageError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_507);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_507)
        );
    });
    it("Should return formatted instance of InsufficientStorageError which extends to KitHttpError", function () {
        const error = new InsufficientStorageError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof InsufficientStorageError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_507);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_507)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing LoopDetectedError ***", function () {
    it("Should return instance of LoopDetectedError which extends to KitHttpError", function () {
        const error = new LoopDetectedError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof LoopDetectedError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_508);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_508)
        );
    });
    it("Should return formatted instance of LoopDetectedError which extends to KitHttpError", function () {
        const error = new LoopDetectedError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof LoopDetectedError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_508);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_508)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing NotExtendedError ***", function () {
    it("Should return instance of NotExtendedError which extends to KitHttpError", function () {
        const error = new NotExtendedError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof NotExtendedError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_510);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_510)
        );
    });
    it("Should return formatted instance of NotExtendedError which extends to KitHttpError", function () {
        const error = new NotExtendedError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof NotExtendedError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_510);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_510)
        );
        expect(error.details).toEqual(undefined);
    });
});
describe("*** Testing NetworkAuthenticationRequiredError ***", function () {
    it("Should return instance of NetworkAuthenticationRequiredError which extends to KitHttpError", function () {
        const error = new NetworkAuthenticationRequiredError();
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof NetworkAuthenticationRequiredError).toBe(true);
        expect(error.statusCode).toBe(STATUS_CODES.HTTP_CODE_511);
        expect(error.message).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_511)
        );
    });
    it("Should return formatted instance of NetworkAuthenticationRequiredError which extends to KitHttpError", function () {
        const error = new NetworkAuthenticationRequiredError().setFormatter(
            (statusCode, message) => ({
                code: statusCode,
                msg: message,
            })
        );
        expect(error instanceof KitHttpError).toBe(true);
        expect(error instanceof NetworkAuthenticationRequiredError).toBe(true);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_511);
        expect(error.msg).toBe(
            getStatusDescription(STATUS_CODES.HTTP_CODE_511)
        );
        expect(error.details).toEqual(undefined);
    });
});

describe("*** Testing KitHttpError ***", function () {
    it("Should be an instance of KitHttpError when no formatter is provided", function () {
        const error = new KitHttpError(
            STATUS_CODES.HTTP_CODE_400,
            "Testing KitHttpError"
        );
        expect(error instanceof KitHttpError);
    });
    it("Should be an instance of KitHttpError when formatter is provided with args", function () {
        const error = new KitHttpError(
            STATUS_CODES.HTTP_CODE_400,
            "Testing KitHttpError",
            {},
            "test",
            "test2"
        ).setFormatter((statusCode, message, details, ...args) => ({
            code: statusCode,
            msg: message,
            details,
        }));
        expect(error instanceof KitHttpError);
        expect(error.code).toBe(STATUS_CODES.HTTP_CODE_400);
        expect(error.msg).toBe("Testing KitHttpError");
        expect(error.details).toEqual({});
    });
    it("Should return raw inputs with additional arguments", function () {
        const test = new KitHttpError(
            STATUS_CODES.HTTP_CODE_400,
            "Testing KitHttpError",
            {},
            "argument1",
            "argument2"
        );
        const rawInputs = test.getInputs();
        expect(test instanceof KitHttpError);
        expect(typeof rawInputs).toBe("object");
        expect(rawInputs.statusCode).toBe(STATUS_CODES.HTTP_CODE_400);
        expect(rawInputs.message).toBe("Testing KitHttpError");
        expect(rawInputs.details).toStrictEqual({});
        expect(rawInputs.args).toBeInstanceOf(Array);
        expect(rawInputs.args).toEqual(["argument1", "argument2"]);
    });
    it("Should return proper serialized inputs", function () {
        const test = new KitHttpError(
            STATUS_CODES.HTTP_CODE_400,
            "Testing KitHttpError",
            {},
            "argument1",
            "argument2"
        );
        const json = JSON.parse(JSON.stringify(test));
        expect(test instanceof KitHttpError);
        expect(typeof json).toBe("object");
        expect(json.statusCode).toBe(STATUS_CODES.HTTP_CODE_400);
        expect(json.message).toBe("Testing KitHttpError");
        expect(json.details).toStrictEqual({});
    });
    it("Should return formatted serialized inputs when instance formatter is provided", function () {
        const test = new KitHttpError(
            STATUS_CODES.HTTP_CODE_400,
            "Testing KitHttpError",
            { test: true }
        ).setFormatter((statusCode, message, details) => ({
            code: statusCode,
            msg: message,
            det: details,
        }));
        const json = JSON.parse(JSON.stringify(test));
        expect(json.code).toBe(STATUS_CODES.HTTP_CODE_400);
        expect(json.msg).toBe("Testing KitHttpError");
        expect(json.det).toStrictEqual({ test: true });
    });
});

describe("*** Testing KitHttpErrorConfig ***", function () {
    it("Should return false when global formatter is not set", function () {
        const isFormatterSet = KitHttpErrorConfig.shouldUseKitHttpErrors();
        expect(typeof isFormatterSet).toBe("boolean");
        expect(isFormatterSet).toBe(false);
    });
    it("Should return true when global formatter is not set", function () {
        KitHttpErrorConfig.configureFormatter(
            (statusCode, message, details, ...args) => ({
                list: args,
            })
        );
        const isFormatterSet = KitHttpErrorConfig.shouldUseKitHttpErrors();
        expect(typeof isFormatterSet).toBe("boolean");
        expect(isFormatterSet).toBe(true);
    });
    it("Should reset global formatter state when resetFormatter is called", function () {
        KitHttpErrorConfig.configureFormatter(
            (statusCode, message, details, ...args) => ({
                list: args,
            })
        );
        expect(KitHttpErrorConfig.shouldUseKitHttpErrors()).toBe(true);
        KitHttpErrorConfig.resetFormatter();
        expect(KitHttpErrorConfig.shouldUseKitHttpErrors()).toBe(false);
    });
});

describe("*** Testing KitHttpError with global formatter ***", function () {
    it("Should be an instance of KitHttpError when no formatter is provided", function () {
        KitHttpErrorConfig.configureFormatter(
            (statusCode, message, details, ...args) => ({
                list: args,
            })
        );
        const error = new KitHttpError(
            STATUS_CODES.HTTP_CODE_400,
            "Testing KitHttpError",
            {},
            "kit2"
        );
        expect(error instanceof KitHttpError);
        expect(error.list).toEqual(["kit2"]);
    });
    it("Should return raw inputs", function () {
        KitHttpErrorConfig.configureFormatter(() => {});
        const test = new KitHttpError(
            STATUS_CODES.HTTP_CODE_400,
            "Testing KitHttpError"
        );
        const rawInputs = test.getInputs();
        expect(test instanceof KitHttpError);
        expect(typeof rawInputs).toBe("object");
        expect(rawInputs.statusCode).toBe(STATUS_CODES.HTTP_CODE_400);
        expect(rawInputs.message).toBe("Testing KitHttpError");
        expect(rawInputs.details).toBe(undefined);
        expect(rawInputs.args).toStrictEqual([]);
    });
    it("Should return proper serialized inputs", function () {
        KitHttpErrorConfig.configureFormatter(
            (statusCode, message, details, ...args) => {
                return {
                    code: statusCode,
                    msg: message,
                    det: details,
                    arg1: args[0],
                    arg2: args[1],
                };
            }
        );
        const test = new KitHttpError(
            STATUS_CODES.HTTP_CODE_400,
            "Testing KitHttpError",
            {},
            "argument1",
            "argument2"
        );
        const json = JSON.parse(JSON.stringify(test));
        expect(test instanceof KitHttpError);
        expect(typeof json).toBe("object");
        expect(json.code).toBe(STATUS_CODES.HTTP_CODE_400);
        expect(json.msg).toBe("Testing KitHttpError");
        expect(json.det).toStrictEqual({});
        expect(json.arg1).toBe("argument1");
        expect(json.arg2).toBe("argument2");
    });
});

describe("*** Testing rfcProblemDetailsFormatter and useRfcProblemDetails ***", function () {
    // RFC 9457: `title` is the same for every occurrence (the status phrase), and
    // `detail` explains this occurrence.
    afterEach(function () {
        KitHttpErrorConfig.resetFormatter();
    });

    it("Should use the status phrase as title and the message as detail", function () {
        const result = rfcProblemDetailsFormatter(
            404,
            "Resource Not Found",
            undefined
        ) as any;
        expect(result).toEqual({
            type: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5",
            title: "Not Found",
            status: 404,
            detail: "Resource Not Found",
        });
    });

    it("Should leave detail out when the message is only the status phrase", function () {
        expect(rfcProblemDetailsFormatter(404, "Not Found", undefined)).toEqual(
            {
                type: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5",
                title: "Not Found",
                status: 404,
            }
        );
        expect(
            (rfcProblemDetailsFormatter(404, "", undefined) as any).detail
        ).toBeUndefined();
        expect(
            (
                rfcProblemDetailsFormatter(
                    404,
                    undefined as unknown as string,
                    undefined
                ) as any
            ).detail
        ).toBeUndefined();
    });

    it("Should use a string details as detail when the message is the status phrase", function () {
        const result = rfcProblemDetailsFormatter(
            404,
            "Not Found",
            "User with ID 10 does not exist."
        ) as any;
        expect(result.title).toBe("Not Found");
        expect(result.detail).toBe("User with ID 10 does not exist.");
        expect(result.invalidParams).toBeUndefined();
    });

    it("Should put a string details after the message in detail", function () {
        const result = rfcProblemDetailsFormatter(
            400,
            "Invalid input",
            "email must be valid"
        ) as any;
        expect(result.title).toBe("Bad Request");
        expect(result.detail).toBe("Invalid input: email must be valid");
        expect(
            (rfcProblemDetailsFormatter(400, "Invalid input", "") as any).detail
        ).toBe("Invalid input");
    });

    it("Should make an object details extension members, never overwriting standard members", function () {
        const result = rfcProblemDetailsFormatter(404, "User 42 not found", {
            userId: "42",
            type: "x",
            title: "x",
            status: 1,
            detail: "x",
            instance: "x",
        }) as any;
        expect(result).toEqual({
            type: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5",
            title: "Not Found",
            status: 404,
            detail: "User 42 not found",
            userId: "42",
        });
    });

    it("Should make validation issues invalidParams", function () {
        const issues = [{ path: ["email"], message: "Invalid email" }];
        const result = rfcProblemDetailsFormatter(400, "Validation Failed", {
            issues,
            source: "body",
        }) as any;
        expect(result.detail).toBe("Validation Failed");
        expect(result.invalidParams).toEqual(issues);
        expect(result.source).toBe("body");
        expect(result.issues).toBeUndefined();
    });

    it("Should make an array details invalidParams", function () {
        const issues = [{ field: "username", message: "Required" }];
        const result = rfcProblemDetailsFormatter(
            400,
            "Validation Failed",
            issues
        ) as any;
        expect(result.status).toBe(400);
        expect(result.detail).toBe("Validation Failed");
        expect(result.invalidParams).toEqual(issues);
    });

    it("Should keep an issues member that is not an array as an extension member", function () {
        const result = rfcProblemDetailsFormatter(400, "Bad", {
            issues: "none",
        }) as any;
        expect(result.issues).toBe("none");
        expect(result.invalidParams).toBeUndefined();
    });

    it("Should handle status codes without a registered phrase", function () {
        const result = rfcProblemDetailsFormatter(
            499,
            "Client closed request",
            undefined
        ) as any;
        expect(result.title).toBe("Unknown Error");
        expect(result.status).toBe(499);
        expect(result.detail).toBe("Client closed request");
        expect(result.type).toBe(
            "https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml"
        );
    });

    it("Should format first arg as instance when it is a string", function () {
        const result = rfcProblemDetailsFormatter(
            403,
            "Forbidden",
            "Access denied",
            "/api/v1/admin"
        ) as any;
        expect(result.status).toBe(403);
        expect(result.detail).toBe("Access denied");
        expect(result.instance).toBe("/api/v1/admin");
    });

    it("Should leave instance undefined when first arg is not a string", function () {
        const result = rfcProblemDetailsFormatter(
            500,
            "Internal Server Error",
            undefined,
            12345
        ) as any;
        expect(result.status).toBe(500);
        expect(result.instance).toBeUndefined();
    });

    it("Should activate RFC Problem Details globally with useRfcProblemDetails", function () {
        KitHttpErrorConfig.useRfcProblemDetails();
        expect(KitHttpErrorConfig.shouldUseKitHttpErrors()).toBe(true);

        const error = new KitHttpError(
            404,
            "Target item not found",
            undefined,
            "/items/42"
        );
        const json = JSON.parse(JSON.stringify(error));
        expect(json.type).toBe(
            "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5"
        );
        expect(json.title).toBe("Not Found");
        expect(json.status).toBe(404);
        expect(json.detail).toBe("Target item not found");
        expect(json.instance).toBe("/items/42");
        // The instance keeps its HTTP status and message alongside the formatted members.
        expect(error.statusCode).toBe(404);
        expect(error.message).toBe("Target item not found");
    });

    it("Should verify problemDetailsFormatter is an alias for rfcProblemDetailsFormatter", function () {
        expect(problemDetailsFormatter).toBe(rfcProblemDetailsFormatter);
    });

    it("Should activate RFC Problem Details globally with useProblemDetails alias", function () {
        KitHttpErrorConfig.useProblemDetails();
        expect(KitHttpErrorConfig.shouldUseKitHttpErrors()).toBe(true);

        const error = new KitHttpError(
            400,
            "Missing required payload",
            undefined,
            "/api/v1/register"
        );
        const json = JSON.parse(JSON.stringify(error));
        expect(json.type).toBe(
            "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.1"
        );
        expect(json.title).toBe("Bad Request");
        expect(json.status).toBe(400);
        expect(json.detail).toBe("Missing required payload");
        expect(json.instance).toBe("/api/v1/register");
    });
});

describe("*** Testing legacyProblemDetailsFormatter (the 1.x shape) ***", function () {
    afterEach(function () {
        KitHttpErrorConfig.resetFormatter();
    });

    it("Should produce exactly the 1.x output", function () {
        expect(
            legacyProblemDetailsFormatter(404, "Resource Not Found", undefined)
        ).toEqual({
            type: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5",
            title: "Resource Not Found",
            status: 404,
        });
        expect(
            legacyProblemDetailsFormatter(
                404,
                "Not Found",
                "User 10 does not exist."
            )
        ).toEqual({
            type: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5",
            title: "Not Found",
            status: 404,
            detail: "User 10 does not exist.",
        });
        const issues = [{ field: "username", message: "Required" }];
        expect(
            legacyProblemDetailsFormatter(
                400,
                "Validation Failed",
                issues,
                "/signup"
            )
        ).toEqual({
            type: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.1",
            title: "Validation Failed",
            status: 400,
            invalidParams: issues,
            instance: "/signup",
        });
        expect(legacyProblemDetailsFormatter(400, "Bad", { a: 1 }, 7)).toEqual({
            type: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.1",
            title: "Bad",
            status: 400,
            invalidParams: { a: 1 },
        });
    });

    it("Should be selected by useProblemDetails({ legacyProblemDetails: true })", function () {
        KitHttpErrorConfig.useProblemDetails({ legacyProblemDetails: true });
        expect(new KitHttpError(404, "missing").toJSON()).toMatchObject({
            title: "missing",
            status: 404,
        });
        KitHttpErrorConfig.useRfcProblemDetails({ legacyProblemDetails: true });
        expect(new KitHttpError(409, "taken").toJSON()).toMatchObject({
            title: "taken",
            status: 409,
        });
        KitHttpErrorConfig.useProblemDetails({ legacyProblemDetails: false });
        expect(new KitHttpError(409, "taken").toJSON()).toMatchObject({
            title: "Conflict",
            detail: "taken",
        });
    });
});

describe("*** Testing KitHttpError Headers and toResponse ***", function () {
    afterEach(() => {
        KitHttpErrorConfig.resetFormatter();
    });

    it("Should set single header using setHeader with method chaining", function () {
        const error = new KitHttpError(401, "Unauthorized");
        const chained = error.setHeader(
            "WWW-Authenticate",
            'Bearer error="invalid_token"'
        );
        expect(chained).toBe(error);
        expect(error.headers).toEqual({
            "WWW-Authenticate": 'Bearer error="invalid_token"',
        });
        error.setHeader("X-Custom", "test");
        expect(error.headers).toEqual({
            "WWW-Authenticate": 'Bearer error="invalid_token"',
            "X-Custom": "test",
        });
    });

    it("Should set multiple headers using setHeaders", function () {
        const error = new KitHttpError(429, "Too Many Requests");
        error.setHeaders({
            "Retry-After": "60",
            "X-RateLimit-Limit": "100",
        });
        expect(error.headers).toEqual({
            "Retry-After": "60",
            "X-RateLimit-Limit": "100",
        });
        error.setHeaders({ "X-RateLimit-Remaining": "0" });
        expect(error.headers).toEqual({
            "Retry-After": "60",
            "X-RateLimit-Limit": "100",
            "X-RateLimit-Remaining": "0",
        });
    });

    it("Should convert error to WHATWG Response with standard JSON", async function () {
        KitHttpErrorConfig.resetFormatter();
        const error = new KitHttpError(404, "User Not Found", { id: 42 });
        error.setHeader("X-Trace-Id", "trace-123");

        const response = error.toResponse();
        expect(response).toBeInstanceOf(Response);
        expect(response.status).toBe(404);
        expect(response.headers.get("content-type")).toBe("application/json");
        expect(response.headers.get("x-trace-id")).toBe("trace-123");

        const body = await response.json();
        expect(body).toEqual({
            statusCode: 404,
            message: "User Not Found",
            details: { id: 42 },
        });
    });

    it("Should convert error to WHATWG Response with RFC Problem Details", async function () {
        KitHttpErrorConfig.useProblemDetails();
        const error = new KitHttpError(
            400,
            "Bad Request",
            "Invalid email format",
            "/api/v1/auth"
        );
        const response = error.toResponse();
        expect(response.status).toBe(400);
        expect(response.headers.get("content-type")).toBe(
            "application/problem+json"
        );

        const body = await response.json();
        expect(body.type).toBe(
            "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.1"
        );
        expect(body.title).toBe("Bad Request");
        expect(body.status).toBe(400);
        expect(body.detail).toBe("Invalid email format");
        expect(body.instance).toBe("/api/v1/auth");
    });

    it("Should merge init.headers when provided as object, Headers, or array", function () {
        const error = new KitHttpError(400, "Bad Request");

        const resObj = error.toResponse({
            headers: { "X-Object-Header": "yes" },
        });
        expect(resObj.headers.get("x-object-header")).toBe("yes");

        const headersInst = new Headers({ "X-Headers-Inst": "yes" });
        const resInst = error.toResponse({ headers: headersInst });
        expect(resInst.headers.get("x-headers-inst")).toBe("yes");

        const resArr = error.toResponse({
            headers: [["X-Array-Header", "yes"]],
        });
        expect(resArr.headers.get("x-array-header")).toBe("yes");
    });

    it("Should fallback to rawInputs.statusCode if statusCode is deleted", function () {
        const error = new KitHttpError(404, "Error");
        // @ts-ignore
        delete error.statusCode;
        const res = error.toResponse();
        expect(res.status).toBe(404);
    });

    it("Should throw ReferenceError when global Response is undefined", function () {
        const error = new KitHttpError(500, "Server Error");
        const originalResponse = global.Response;
        try {
            // @ts-ignore
            delete global.Response;
            expect(() => error.toResponse()).toThrow(ReferenceError);
        } finally {
            global.Response = originalResponse;
        }
    });

    it("Should test isKitHttpError and isKitError type guards", function () {
        const httpErr = new KitHttpError(400, "Bad Request");
        const genErr = new KitGeneralError(400, "Bad Request");

        expect(isKitHttpError(httpErr)).toBe(true);
        expect(isKitHttpError(genErr)).toBe(false);
        expect(isKitGeneralErrorFromHttp(genErr)).toBe(true);

        const duckHttp = {
            name: "Error",
            message: "duck",
            statusCode: 400,
            getInputs: () => ({
                statusCode: 400,
                message: "duck",
                details: undefined,
                args: [],
            }),
            toJSON: () => ({ statusCode: 400, message: "duck" }),
            setFormatter: () => duckHttp,
        };
        Object.setPrototypeOf(duckHttp, Error.prototype);
        expect(isKitHttpError(duckHttp)).toBe(true);

        expect(isKitHttpError(new Error("standard error"))).toBe(false);
        expect(isKitHttpError(null)).toBe(false);
        expect(isKitHttpError(undefined)).toBe(false);
        expect(isKitHttpError("string")).toBe(false);
        expect(isKitHttpError(123)).toBe(false);
        expect(isKitHttpError({})).toBe(false);

        // isKitError tests
        expect(isKitError(httpErr)).toBe(true);
        expect(isKitError(genErr)).toBe(true);
        expect(isKitError(duckHttp)).toBe(true);
        expect(isKitError(new Error("standard error"))).toBe(false);
        expect(isKitError(null)).toBe(false);
        expect(isKitError(undefined)).toBe(false);
    });
});
