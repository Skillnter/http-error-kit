/**
 * Formatter output and extra arguments are copied onto the error as data, but
 * never over its methods, getters, name or internal state: a `details` object
 * can carry client-supplied keys, and with Problem Details on they become
 * members of the formatter's output.
 */
import {
    KitHttpError,
    KitHttpErrorConfig,
    NotFoundError,
    isKitError,
    serializeKitError,
} from "../src";
import { NotFoundError as HttpNotFoundError } from "../src/http.error";

const hostileDetails = (): Record<string, unknown> =>
    JSON.parse(
        JSON.stringify({
            toJSON: "x",
            toResponse: "x",
            setHeader: "x",
            setHeaders: "x",
            setFormatter: "x",
            getInputs: "x",
            rawInputs: { statusCode: 200 },
            instanceFormatter: "x",
            headers: { "set-cookie": "session=attacker" },
            name: "Hacked",
            constructor: "x",
            toString: "x",
            userId: "42",
        }).replace('"userId"', '"__proto__":{"polluted":true},"userId"')
    );

const errorsUnderTest = (): [string, KitHttpError | NotFoundError][] => [
    ["KitHttpError", new KitHttpError(404, "missing", hostileDetails())],
    ["http NotFoundError", new HttpNotFoundError("missing", hostileDetails())],
    ["root NotFoundError", new NotFoundError("missing", hostileDetails())],
];

const expectIntact = (error: KitHttpError | NotFoundError, name: string) => {
    expect(typeof error.toJSON).toBe("function");
    expect(typeof error.toResponse).toBe("function");
    expect(typeof error.setHeader).toBe("function");
    expect(typeof error.setHeaders).toBe("function");
    expect(typeof error.setFormatter).toBe("function");
    expect(typeof error.getInputs).toBe("function");
    expect(error.getInputs().statusCode).toBe(404);
    expect(error.headers).toBeUndefined();
    expect(error.name).toBe(name);
    expect(String(error)).toBe(`${name}: missing`);
    expect(isKitError(error)).toBe(true);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
};

describe("error data never overwrites the error's own members", () => {
    afterEach(() => {
        KitHttpErrorConfig.resetFormatter();
    });

    it("Problem Details: details keys stay in the body, not on the error", () => {
        KitHttpErrorConfig.useProblemDetails();
        for (const [label, error] of errorsUnderTest()) {
            const name =
                label === "KitHttpError" ? "KitHttpError" : "NotFoundError";
            expectIntact(error, name);
            expect(error.userId).toBe("42");

            const result = serializeKitError(error);
            expect(result?.status).toBe(404);
            expect(result?.headers).toEqual({});
            expect(result?.contentType).toBe("application/problem+json");
            const body = result?.body as Record<string, unknown>;
            expect(Object.getPrototypeOf(body)).toBe(Object.prototype);
            expect(Object.keys(body)).not.toContain("__proto__");
            expect(body.polluted).toBeUndefined();
            expect(body.userId).toBe("42");
            expect(body.toJSON).toBe("x");
            expect(body.status).toBe(404);
        }
    });

    it("custom formatter: its output can't replace methods, name or headers", () => {
        KitHttpErrorConfig.configureFormatter(
            (statusCode, message, details) => ({
                ...(details as object),
                code: statusCode,
                msg: message,
            })
        );
        for (const [label, error] of errorsUnderTest()) {
            expectIntact(
                error,
                label === "KitHttpError" ? "KitHttpError" : "NotFoundError"
            );
            expect(error.code).toBe(404);
            expect(serializeKitError(error)?.headers).toEqual({});
        }
    });

    it("setFormatter: the instance formatter's output is filtered too", () => {
        const error = new KitHttpError(404, "missing").setFormatter(() =>
            hostileDetails()
        );
        expectIntact(error, "KitHttpError");
        expect(error.userId).toBe("42");
    });

    it("no formatter: object arguments can't replace methods or headers", () => {
        const error = new KitHttpError(
            404,
            "missing",
            undefined,
            hostileDetails()
        );
        expectIntact(error, "KitHttpError");
        expect(error.userId).toBe("42");
        expect(serializeKitError(error)?.body).toEqual({
            statusCode: 404,
            message: "missing",
            details: undefined,
        });
    });

    it("copies symbol members, but not over the brand getter", () => {
        const tag = Symbol("tag");
        const brand = Symbol.for("http-error-kit.error");
        KitHttpErrorConfig.configureFormatter(() => ({
            [tag]: 1,
            [brand]: "general",
        }));
        const error = new KitHttpError(404, "missing");
        expect((error as unknown as Record<symbol, unknown>)[tag]).toBe(1);
        expect((error as unknown as Record<symbol, unknown>)[brand]).toBe(
            "http"
        );
    });

    it("ignores a formatter that returns a primitive instead of spreading it", () => {
        KitHttpErrorConfig.configureFormatter(
            () => "body" as unknown as Record<string, unknown>
        );
        const error = new KitHttpError(404, "missing");
        expect(Object.keys(error)).not.toContain("0");
        expect(error.toJSON()).toBe("body");
    });
});
