import { KIT_ERROR_BRAND } from "../constants/kit-error-brand.constant";
import { KitErrorKind } from "../types/kit-error-kind.type";
import { ClassConstructor } from "../types/class-constructor.type";

/**
 * Reads the brand of a value: the kind of kit error it is.
 * @param {unknown} value - The value to inspect.
 * @returns {KitErrorKind | undefined} `"http"` or `"general"`, or `undefined` if
 * the value isn't a kit error.
 * @internal
 */
export const kitErrorKind = (value: unknown): KitErrorKind | undefined => {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }
  // KIT_ERROR_BRAND is a constant symbol, not input
  // eslint-disable-next-line security/detect-object-injection
  const kind = (value as { [KIT_ERROR_BRAND]?: unknown })[KIT_ERROR_BRAND];
  return kind === "http" || kind === "general" ? kind : undefined;
};

/**
 * The kind of each error created by the root classes (`new NotFoundError()` from
 * "http-error-kit"), fixed when the error is created: `"http"` if a global
 * formatter was configured then, `"general"` otherwise. Changing the
 * configuration later doesn't change errors that already exist.
 * @internal
 */
export const dynamicErrorKinds = new WeakMap<object, KitErrorKind>();

/**
 * `instanceof` as the language defines it, ignoring any `Symbol.hasInstance`
 * override on the class.
 * @param {unknown} value - The value to check.
 * @param {ClassConstructor} constructor - The class.
 * @returns {boolean} True if `constructor.prototype` is in the value's prototype chain.
 * @internal
 */
export const ordinaryInstanceOf = (
  value: unknown,
  constructor: ClassConstructor,
): boolean => Function.prototype[Symbol.hasInstance].call(constructor, value);

/**
 * Lets `value instanceof base` also accept root-class errors of the given kind
 * (whose prototype chain doesn't contain `base.prototype`), while subclasses of
 * `base` keep the ordinary check. Defined with `Object.defineProperty` because
 * `Function.prototype[Symbol.hasInstance]` is read-only, so assigning it fails.
 * @param {ClassConstructor} base - KitHttpError or KitGeneralError.
 * @param {KitErrorKind} kind - The root-class kind `base` should accept.
 * @returns {void} Does not return a value.
 * @internal
 */
export const acceptDynamicKind = (
  base: ClassConstructor,
  kind: KitErrorKind,
): void => {
  Object.defineProperty(base, Symbol.hasInstance, {
    configurable: true,
    value: function (this: ClassConstructor, value: unknown): boolean {
      return (
        ordinaryInstanceOf(value, this) ||
        (this === base &&
          typeof value === "object" &&
          value !== null &&
          dynamicErrorKinds.get(value) === kind)
      );
    },
  });
};
