/**
 * The root classes (`new NotFoundError()` from "http-error-kit") take their kind
 * from the configuration when they are created: KitGeneralError-based without a
 * global formatter, KitHttpError-based with one. 1.x did this by re-pointing the
 * class's prototype on each construction, which emptied `message` and changed the
 * kind of errors created earlier (audit C1, M1), and typed them as plain `Error`
 * (H2). These tests pin down the 2.0 behaviour.
 */
import {
    BadRequestError,
    ConflictError,
    ContentTooLargeError,
    KitGeneralError,
    KitHttpError,
    KitHttpErrorConfig,
    NotFoundError,
    RangeNotSatisfiableError,
    RequestTooLongError,
    RequestUriTooLongError,
    RequestedRangeNotSatisfiableError,
    TooManyRequestsError,
    UnauthorizedError,
    UnprocessableContentError,
    UnprocessableEntityError,
    UriTooLongError,
    isKitError,
    isKitGeneralError,
    isKitHttpError,
} from "../src";
import * as http from "../src/http.error";
import * as generic from "../src/general.error";

describe("Root classes", () => {
    afterEach(() => {
        KitHttpErrorConfig.resetFormatter();
    });

    describe("message, name and statusCode are always set (C1)", () => {
        it("without a formatter", () => {
            const error = new NotFoundError("user not found", { userId: "42" });
            expect(error.message).toBe("user not found");
            expect(error.name).toBe("NotFoundError");
            expect(error.statusCode).toBe(404);
            expect(error.details).toEqual({ userId: "42" });
            expect(String(error)).toBe("NotFoundError: user not found");
            expect(error.stack?.split("\n")[0]).toBe(
                "NotFoundError: user not found"
            );
        });

        it("with a formatter, whose output doesn't replace them", () => {
            KitHttpErrorConfig.configureFormatter((statusCode, message) => ({
                statusCode: "oops",
                message: 42,
                code: statusCode,
                msg: message,
            }));
            const error = new ConflictError("email taken");
            expect(error.statusCode).toBe(409);
            expect(error.message).toBe("email taken");
            expect(error.name).toBe("ConflictError");
            expect(error.code).toBe(409);
            expect(error.msg).toBe("email taken");
        });

        it("with Problem Details", () => {
            KitHttpErrorConfig.useProblemDetails();
            const error = new UnauthorizedError("sign in required");
            expect(error.statusCode).toBe(401);
            expect(error.message).toBe("sign in required");
            expect(error.toJSON()).toEqual({
                type: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.2",
                title: "Unauthorized",
                status: 401,
                detail: "sign in required",
            });
        });

        it("defaults the message to the status phrase", () => {
            expect(new NotFoundError().message).toBe("Not Found");
            expect(new BadRequestError(undefined, { a: 1 }).message).toBe(
                "Bad Request"
            );
            KitHttpErrorConfig.useProblemDetails();
            expect(new TooManyRequestsError().message).toBe(
                "Too Many Requests"
            );
            expect(new TooManyRequestsError().toJSON()).toEqual({
                type: "https://www.rfc-editor.org/rfc/rfc6585.html",
                title: "Too Many Requests",
                status: 429,
            });
        });

        it("keeps message, statusCode and name out of enumeration", () => {
            const error = new NotFoundError("x");
            expect(Object.keys(error)).not.toContain("name");
            expect(Object.keys(error)).not.toContain("message");
            expect(Object.getOwnPropertySymbols(error)).toHaveLength(0);
        });
    });

    describe("the kind is fixed when the error is created (M1)", () => {
        it("without a formatter: KitGeneralError", () => {
            const error = new NotFoundError("x");
            expect(error).toBeInstanceOf(NotFoundError);
            expect(error).toBeInstanceOf(KitGeneralError);
            expect(error).not.toBeInstanceOf(KitHttpError);
            expect(error).toBeInstanceOf(Error);
            expect(isKitGeneralError(error)).toBe(true);
            expect(isKitHttpError(error)).toBe(false);
            expect(isKitError(error)).toBe(true);
        });

        it("with a formatter: KitHttpError", () => {
            KitHttpErrorConfig.useProblemDetails();
            const error = new NotFoundError("x");
            expect(error).toBeInstanceOf(NotFoundError);
            expect(error).toBeInstanceOf(KitHttpError);
            expect(error).not.toBeInstanceOf(KitGeneralError);
            expect(isKitHttpError(error)).toBe(true);
            expect(isKitGeneralError(error)).toBe(false);
        });

        it("configuring later doesn't change errors that already exist", () => {
            const before = new NotFoundError("before");
            KitHttpErrorConfig.useProblemDetails();
            const after = new NotFoundError("after");

            expect(isKitGeneralError(before)).toBe(true);
            expect(before).toBeInstanceOf(KitGeneralError);
            expect(before.message).toBe("before");
            expect(before.toJSON()).toEqual({
                statusCode: 404,
                message: "before",
                details: undefined,
            });

            expect(isKitHttpError(after)).toBe(true);
            expect(after.toJSON()).toMatchObject({
                title: "Not Found",
                detail: "after",
            });

            KitHttpErrorConfig.resetFormatter();
            expect(isKitHttpError(after)).toBe(true);
            expect(after.toJSON()).toEqual({
                statusCode: 404,
                message: "after",
                details: undefined,
            });
        });

        it("a general-kind error follows changes to its fields, like KitGeneralError", () => {
            const error = new NotFoundError("x");
            error.message = "changed";
            expect(error.toJSON()).toEqual({
                statusCode: 404,
                message: "changed",
                details: undefined,
            });
        });

        it("a general-kind error ignores formatter arguments, like KitGeneralError", () => {
            const error = new NotFoundError("x", undefined, { traceId: "t" });
            expect(error.getInputs()).toEqual({
                statusCode: 404,
                message: "x",
                details: undefined,
                args: [],
            });
            expect(error.traceId).toBeUndefined();
        });

        it("an http-kind error merges object arguments without a formatter, like KitHttpError", () => {
            KitHttpErrorConfig.configureFormatter((s, m, d, ...args) => ({
                s,
                m,
                d,
                args,
            }));
            const error = new NotFoundError("x", { a: 1 }, "trace-1");
            expect(error.getInputs().args).toEqual(["trace-1"]);
            expect(error.toJSON()).toEqual({
                s: 404,
                m: "x",
                d: { a: 1 },
                args: ["trace-1"],
            });
        });
    });

    describe("typed as kit errors (H2)", () => {
        it("compiles and runs setHeader, toResponse and toJSON without casts", async () => {
            const error = new TooManyRequestsError("slow down").setHeader(
                "Retry-After",
                "60"
            );
            const response = error.toResponse();
            expect(response.status).toBe(429);
            expect(response.headers.get("retry-after")).toBe("60");
            expect(response.headers.get("content-type")).toBe(
                "application/json"
            );
            expect(await response.json()).toEqual({
                statusCode: 429,
                message: "slow down",
            });
        });

        it("toResponse sends Problem Details with its content type", async () => {
            KitHttpErrorConfig.useProblemDetails();
            const response = new NotFoundError("gone")
                .setHeaders({ "X-A": "1" })
                .toResponse({ headers: { "X-B": "2" } });
            expect(response.headers.get("content-type")).toBe(
                "application/problem+json"
            );
            expect(response.headers.get("x-a")).toBe("1");
            expect(response.headers.get("x-b")).toBe("2");
            expect(await response.json()).toMatchObject({
                title: "Not Found",
                detail: "gone",
            });
        });

        it("setFormatter formats one error, of either kind", () => {
            const general = new NotFoundError("x").setFormatter((s, m) => ({
                code: s,
                text: m,
            }));
            expect(general.toJSON()).toEqual({ code: 404, text: "x" });
            expect(general.statusCode).toBe(404);
            expect(isKitGeneralError(general)).toBe(true);

            KitHttpErrorConfig.useProblemDetails();
            const httpKind = new NotFoundError("y").setFormatter((s, m) => ({
                code: s,
                text: m,
            }));
            expect(httpKind.toJSON()).toEqual({ code: 404, text: "y" });
        });
    });

    describe("KitHttpError without a formatter", () => {
        it("merges object arguments into the error and skips the rest", () => {
            const error = new KitHttpError(
                400,
                "bad",
                undefined,
                { traceId: "t-1" },
                "trace",
                null
            );
            expect(error.traceId).toBe("t-1");
            expect(Object.keys(error)).not.toContain("0");
            expect(error.getInputs().args).toEqual([
                { traceId: "t-1" },
                "trace",
                null,
            ]);
        });
    });

    describe("subclasses you write", () => {
        class UserNotFoundError extends NotFoundError {
            constructor(readonly userId: string) {
                super(`user ${userId} not found`, { userId });
            }
            hint(): string {
                return `check user ${this.userId}`;
            }
        }

        it("keep their own methods, name and prototype chain", () => {
            const error = new UserNotFoundError("42");
            expect(error.hint()).toBe("check user 42");
            expect(error.name).toBe("UserNotFoundError");
            expect(error).toBeInstanceOf(UserNotFoundError);
            expect(error).toBeInstanceOf(NotFoundError);
            expect(error).toBeInstanceOf(KitGeneralError);
            expect(error.statusCode).toBe(404);
            expect(error.message).toBe("user 42 not found");
        });

        it("of KitHttpError and the named /http and /generic classes are named after themselves", () => {
            class ApiError extends KitHttpError {}
            class TeapotError extends http.ImATeapotError {}
            class PlainError extends generic.GoneError {}
            expect(new ApiError(400, "x").name).toBe("ApiError");
            expect(new TeapotError().name).toBe("TeapotError");
            expect(new TeapotError()).toBeInstanceOf(TeapotError);
            expect(new PlainError().name).toBe("PlainError");
            expect(new PlainError()).toBeInstanceOf(PlainError);
            expect(new http.ImATeapotError().name).toBe("ImATeapotError");
            expect(new generic.GoneError().name).toBe("GoneError");
            expect(new KitHttpError(400, "x").name).toBe("KitHttpError");
            expect(new KitGeneralError(400, "x").name).toBe("KitGeneralError");
        });
    });

    describe("RFC 9110 names", () => {
        it.each([
            [
                "root",
                {
                    ContentTooLargeError,
                    RequestTooLongError,
                    UriTooLongError,
                    RequestUriTooLongError,
                    RangeNotSatisfiableError,
                    RequestedRangeNotSatisfiableError,
                    UnprocessableContentError,
                    UnprocessableEntityError,
                },
            ],
            ["/http", http],
            ["/generic", generic],
        ] as const)(
            "%s: old names are the same classes as the new ones",
            (_, m) => {
                expect(m.RequestTooLongError).toBe(m.ContentTooLargeError);
                expect(m.RequestUriTooLongError).toBe(m.UriTooLongError);
                expect(m.RequestedRangeNotSatisfiableError).toBe(
                    m.RangeNotSatisfiableError
                );
                expect(m.UnprocessableEntityError).toBe(
                    m.UnprocessableContentError
                );
                const error = new m.RequestTooLongError();
                expect(error).toBeInstanceOf(m.ContentTooLargeError);
                expect(error.name).toBe("ContentTooLargeError");
            }
        );

        it("use the RFC 9110 phrases as default messages", () => {
            expect(new ContentTooLargeError().message).toBe(
                "Content Too Large"
            );
            expect(new UriTooLongError().message).toBe("URI Too Long");
            expect(new RangeNotSatisfiableError().message).toBe(
                "Range Not Satisfiable"
            );
            expect(new UnprocessableContentError().message).toBe(
                "Unprocessable Content"
            );
            expect(new http.UnprocessableContentError().message).toBe(
                "Unprocessable Content"
            );
            expect(new generic.ContentTooLargeError().statusCode).toBe(413);
        });
    });
});
