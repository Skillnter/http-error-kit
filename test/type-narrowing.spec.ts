import {
  BadRequestError,
  KitHttpError,
  KitHttpErrorConfig,
  NotFoundError,
  isKitError,
  isKitGeneralError,
  isKitHttpError,
} from "../src";
import { KitGeneralError } from "../src/general.error";

// ts-jest type-checks this file: if a root class (NotFoundError and the others)
// declared private members again, TypeScript would narrow it to `never` below
// and the file would no longer compile.
describe("type narrowing of root-class errors", () => {
  afterEach(() => {
    KitHttpErrorConfig.resetFormatter();
  });

  it("isKitError keeps a root-class error's type", () => {
    const error: NotFoundError = new NotFoundError("No user", { id: 1 });
    if (!isKitError(error)) throw new Error("not a kit error");
    const kept: NotFoundError = error.setHeader("X-Trace", "1");
    expect(kept.statusCode).toBe(404);
    expect(kept.headers).toEqual({ "X-Trace": "1" });
  });

  it("filter(isKitError) keeps an array of root-class errors", () => {
    const errors: (NotFoundError | BadRequestError)[] = [
      new NotFoundError(),
      new BadRequestError(),
    ];
    const kept: (NotFoundError | BadRequestError)[] = errors.filter(isKitError);
    expect(kept.map((e) => e.statusCode)).toEqual([404, 400]);
  });

  it("isKitGeneralError and instanceof KitGeneralError narrow to the intersection", () => {
    const error: NotFoundError = new NotFoundError("No user");
    expect(isKitGeneralError(error)).toBe(true);
    if (isKitGeneralError(error)) {
      const general: KitGeneralError = error;
      expect(general.getInputs().statusCode).toBe(404);
    }
    expect(error instanceof KitGeneralError).toBe(true);
    if (error instanceof KitGeneralError) {
      expect(error.message).toBe("No user");
    }
  });

  it("isKitHttpError and instanceof KitHttpError narrow to the intersection", () => {
    KitHttpErrorConfig.configureFormatter((statusCode, message) => ({
      code: statusCode,
      error: message,
    }));
    const error: NotFoundError = new NotFoundError("No user");
    expect(isKitHttpError(error)).toBe(true);
    if (isKitHttpError(error)) {
      const http: KitHttpError = error;
      expect(http.toJSON()).toEqual({ code: 404, error: "No user" });
    }
    expect(error instanceof KitHttpError).toBe(true);
    if (error instanceof KitHttpError) {
      expect(error.setFormatter(() => ({ x: 1 })).toJSON()).toEqual({ x: 1 });
    }
  });
});
