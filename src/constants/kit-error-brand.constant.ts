/**
 * Brand that every build and copy of http-error-kit puts on its errors, under
 * the same global symbol. `instanceof` only recognises errors created by the
 * same copy of a class; the brand also recognises errors from the package's
 * other module build (ES module vs CommonJS) and from other installed copies.
 * @internal
 */
export const KIT_ERROR_BRAND: unique symbol = Symbol.for(
    "http-error-kit.error"
);
