/**
 * An app can load http-error-kit twice: its ES module build and its CommonJS build
 * (an ESM app using a CommonJS adapter), or two installed copies. Each load has its
 * own classes, so `instanceof` fails between them. These tests load a second,
 * isolated copy of the package and check that errors and configuration still work
 * across the two.
 */
import * as kit from "../src";
import * as kitHttp from "../src/http.error";
import * as kitGeneral from "../src/general.error";

type Kit = typeof kit;

const loadSecondCopy = (): Kit => {
    let copy: Kit | undefined;
    jest.isolateModules(() => {
        copy = require("../src");
    });
    return copy as Kit;
};

describe("Errors and configuration across builds and copies", () => {
    let other: Kit;

    beforeAll(() => {
        other = loadSecondCopy();
    });

    afterEach(() => {
        kit.KitHttpErrorConfig.resetFormatter();
    });

    it("loads a genuinely separate copy", () => {
        expect(other.KitHttpError).not.toBe(kit.KitHttpError);
        expect(new other.NotFoundError()).not.toBeInstanceOf(kit.NotFoundError);
    });

    it("recognises KitGeneralError-based errors from the other copy", () => {
        const error = new other.NotFoundError("missing");
        expect(kit.isKitError(error)).toBe(true);
        expect(kit.isKitGeneralError(error)).toBe(true);
        expect(kit.isKitHttpError(error)).toBe(false);
        expect(
            kitGeneral.isKitGeneralError(new other.KitGeneralError(400, "x"))
        ).toBe(true);
    });

    it("recognises KitHttpError-based errors from the other copy", () => {
        other.KitHttpErrorConfig.useProblemDetails();
        const error = new other.ConflictError("taken");
        expect(kit.isKitError(error)).toBe(true);
        expect(kit.isKitHttpError(error)).toBe(true);
        expect(kit.isKitGeneralError(error)).toBe(false);
        expect(kitHttp.isKitHttpError(new other.KitHttpError(409, "x"))).toBe(
            true
        );
    });

    it("shares the configuration: configuring one copy configures the other", () => {
        other.KitHttpErrorConfig.useProblemDetails();
        expect(kit.KitHttpErrorConfig.shouldUseKitHttpErrors()).toBe(true);

        const error = new kit.NotFoundError("missing");
        expect(kit.isKitHttpError(error)).toBe(true);
        expect(error.toJSON()).toMatchObject({
            status: 404,
            title: "Not Found",
            detail: "missing",
        });

        kit.KitHttpErrorConfig.resetFormatter();
        expect(other.KitHttpErrorConfig.shouldUseKitHttpErrors()).toBe(false);
    });

    it("does not treat look-alikes as kit errors", () => {
        const brand = Symbol.for("http-error-kit.error");
        const fake = Object.assign(new Error("x"), { [brand]: "other" });
        expect(kit.isKitError(fake)).toBe(false);
        expect(kit.isKitError({ statusCode: 404, message: "x" })).toBe(false);
        expect(kit.isKitError(null)).toBe(false);
        expect(kit.isKitError("error")).toBe(false);
        expect(kit.isKitError(new Error("plain"))).toBe(false);
    });

    it("keeps the brand out of JSON and enumeration", () => {
        const error = new kit.KitHttpError(400, "bad");
        expect(Object.keys(error)).not.toContain(
            Symbol.for("http-error-kit.error")
        );
        expect(Object.getOwnPropertySymbols(error)).toHaveLength(0);
        expect(
            JSON.stringify(new kit.KitGeneralError(400, "bad"))
        ).not.toContain("general");
    });
});
