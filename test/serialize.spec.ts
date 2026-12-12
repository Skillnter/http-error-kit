/**
 * serializeKitError: the one response every adapter sends for a thrown value.
 */
import {
    BadRequestError,
    KitGeneralError,
    KitHttpError,
    KitHttpErrorConfig,
    NotFoundError,
    TooManyRequestsError,
    serializeKitError,
} from "../src";

const PD_500 = {
    type: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.1",
    title: "Internal Server Error",
    status: 500,
};

describe("serializeKitError", () => {
    afterEach(() => {
        KitHttpErrorConfig.resetFormatter();
    });

    describe("kit errors", () => {
        it("sends their status, body and headers", () => {
            const error = new TooManyRequestsError("slow down").setHeader(
                "Retry-After",
                "60"
            );
            expect(serializeKitError(error)).toEqual({
                status: 429,
                headers: { "Retry-After": "60" },
                contentType: "application/json",
                body: {
                    statusCode: 429,
                    message: "slow down",
                    details: undefined,
                },
            });
        });

        it("sends Problem Details with its content type", () => {
            KitHttpErrorConfig.useProblemDetails();
            const out = serializeKitError(
                new NotFoundError("user not found", { userId: "42" })
            );
            expect(out).toEqual({
                status: 404,
                headers: {},
                contentType: "application/problem+json",
                body: {
                    type: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5",
                    title: "Not Found",
                    status: 404,
                    detail: "user not found",
                    userId: "42",
                },
            });
        });

        it("handles KitGeneralError and KitHttpError, whatever handleUnknownErrors says", () => {
            expect(
                serializeKitError(new KitGeneralError(409, "taken"), {
                    handleUnknownErrors: false,
                })?.status
            ).toBe(409);
            expect(
                serializeKitError(new KitHttpError(503, "maintenance"), {
                    handleUnknownErrors: true,
                })?.status
            ).toBe(503);
        });

        it("falls back to the input status code, then 500, when statusCode was changed", () => {
            const changed = new BadRequestError("x");
            (changed as { statusCode: unknown }).statusCode = "400";
            expect(serializeKitError(changed)?.status).toBe(400);

            const broken = new KitHttpError(999, "x");
            expect(serializeKitError(broken)?.status).toBe(500);
        });

        it("sends only string headers", () => {
            const error = new BadRequestError("x");
            error.headers = { "X-Ok": "1", "X-Bad": 2 as unknown as string };
            expect(serializeKitError(error)?.headers).toEqual({ "X-Ok": "1" });
        });
    });

    describe("other errors", () => {
        it("are left to the caller without handleUnknownErrors", () => {
            expect(serializeKitError(new Error("db down"))).toBeUndefined();
            expect(serializeKitError("x", {})).toBeUndefined();
            expect(
                serializeKitError(null, { handleUnknownErrors: false })
            ).toBeUndefined();
        });

        it.each([
            ["an Error", new Error("SECRET db password")],
            ["a string", "SECRET string"],
            ["null", null],
            ["undefined", undefined],
            [
                "a plain object with a 4xx status",
                { status: 418, message: "SECRET object" },
            ],
            [
                "an Error with a 5xx status",
                Object.assign(new Error("SECRET"), { status: 502 }),
            ],
            [
                "an Error with a non-integer status",
                Object.assign(new Error("SECRET"), { status: 400.5 }),
            ],
        ])("become a masked 500: %s", (_, thrown) => {
            const out = serializeKitError(thrown, {
                handleUnknownErrors: true,
            });
            expect(out).toEqual({
                status: 500,
                headers: {},
                contentType: "application/json",
                body: {
                    statusCode: 500,
                    message: "Internal Server Error",
                    details: undefined,
                },
            });
            expect(JSON.stringify(out)).not.toContain("SECRET");
        });

        it("become a Problem Details 500 when Problem Details is on", () => {
            KitHttpErrorConfig.useProblemDetails();
            expect(
                serializeKitError(new Error("SECRET"), {
                    handleUnknownErrors: true,
                })
            ).toEqual({
                status: 500,
                headers: {},
                contentType: "application/problem+json",
                body: PD_500,
            });
        });

        it("keep a framework's 4xx status, with the status phrase as message", () => {
            const tooLarge = Object.assign(
                new Error("SECRET request entity too large"),
                {
                    statusCode: 413,
                    code: "FST_ERR_CTP_BODY_TOO_LARGE",
                }
            );
            const out = serializeKitError(tooLarge, {
                handleUnknownErrors: true,
            });
            expect(out).toEqual({
                status: 413,
                headers: {},
                contentType: "application/json",
                body: {
                    statusCode: 413,
                    message: "Content Too Large",
                    details: undefined,
                },
            });
        });

        it("use the framework's message and headers when the error is marked expose: true", () => {
            const methodNotAllowed = Object.assign(
                new Error("Use GET or HEAD"),
                {
                    status: 405,
                    expose: true,
                    headers: { Allow: "GET, HEAD", "X-Count": 2 },
                }
            );
            KitHttpErrorConfig.useProblemDetails();
            expect(
                serializeKitError(methodNotAllowed, {
                    handleUnknownErrors: true,
                })
            ).toEqual({
                status: 405,
                headers: { Allow: "GET, HEAD" },
                contentType: "application/problem+json",
                body: {
                    type: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.6",
                    title: "Method Not Allowed",
                    status: 405,
                    detail: "Use GET or HEAD",
                },
            });
        });

        it("prefer status to statusCode, and ignore an empty exposed message", () => {
            const error = Object.assign(new Error(""), {
                status: 400,
                statusCode: 404,
                expose: true,
            });
            expect(
                serializeKitError(error, { handleUnknownErrors: true })?.body
            ).toEqual({
                statusCode: 400,
                message: "Bad Request",
                details: undefined,
            });
        });

        it("name unregistered 4xx statuses generically", () => {
            const error = Object.assign(new Error("x"), { status: 499 });
            expect(
                serializeKitError(error, { handleUnknownErrors: true })?.body
            ).toEqual({
                statusCode: 499,
                message: "Client Error",
                details: undefined,
            });
        });
    });

    describe("values that can't be sent as they are", () => {
        const BRAND = Symbol.for("http-error-kit.error");
        const MASKED = {
            status: 500,
            headers: {},
            contentType: "application/json",
            body: {
                statusCode: 500,
                message: "Internal Server Error",
                details: undefined,
            },
        };

        it("drop headers with an invalid name or a CR, LF or NUL in the value", () => {
            const error = Object.assign(new Error("x"), {
                status: 429,
                headers: {
                    "Retry-After": "5",
                    "Bad\r\nName": "x",
                    "X-Split": "a\r\nSet-Cookie: s=1",
                    "X-Nul": "a\0b",
                    "": "empty",
                    "X Space": "x",
                },
            });
            expect(
                serializeKitError(error, { handleUnknownErrors: true }).headers
            ).toEqual({ "Retry-After": "5" });

            const kitError = new BadRequestError("x").setHeaders({
                "X-Ok": "1",
                "X-Bad": "1\n2",
            });
            expect(serializeKitError(kitError)?.headers).toEqual({
                "X-Ok": "1",
            });
        });

        it("mask a value that throws when it is read, with handleUnknownErrors", () => {
            const getter = Object.defineProperty(
                new Error("secret"),
                "status",
                {
                    get() {
                        throw new Error("getter");
                    },
                }
            );
            const proxy = new Proxy(new Error("secret"), {
                get() {
                    throw new Error("proxy");
                },
                getPrototypeOf() {
                    throw new Error("proxy");
                },
            });
            for (const value of [getter, proxy]) {
                expect(
                    serializeKitError(value, { handleUnknownErrors: true })
                ).toEqual(MASKED);
            }
            expect(() => serializeKitError(proxy)).toThrow("proxy");
        });

        it("mask a kit error whose toJSON throws, with handleUnknownErrors", () => {
            const error = Object.defineProperty(
                new BadRequestError("x"),
                "toJSON",
                {
                    value: () => {
                        throw new Error("formatter");
                    },
                }
            );
            expect(
                serializeKitError(error, { handleUnknownErrors: true })
            ).toEqual(MASKED);
            expect(() => serializeKitError(error)).toThrow("formatter");
        });

        it("treat a branded value without toJSON as an unknown error", () => {
            const fake = { [BRAND]: "http", statusCode: 418, message: "fake" };
            expect(serializeKitError(fake)).toBeUndefined();
            expect(
                serializeKitError(fake, { handleUnknownErrors: true })
            ).toEqual(MASKED);
        });

        it("accept a branded error without getInputs", () => {
            const other = {
                [BRAND]: "http",
                statusCode: "teapot",
                toJSON: () => ({ a: 1 }),
            };
            expect(serializeKitError(other)).toEqual({
                status: 500,
                headers: {},
                contentType: "application/json",
                body: { a: 1 },
            });
        });
    });
});

describe("serializeKitError types", () => {
    it("always returns a response with handleUnknownErrors: true", () => {
        // Compiles only because of the overload: no undefined check needed.
        const status: number = serializeKitError(new Error("x"), {
            handleUnknownErrors: true,
        }).status;
        expect(status).toBe(500);
    });
});
