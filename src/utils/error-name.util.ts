import { ClassConstructor } from "../types/class-constructor.type";

/**
 * Gives an error its class name, so logs and stack traces say `NotFoundError: ...`
 * instead of `Error: ...`. For the kit's own classes the name is passed as a
 * string, because bundlers that minify rename classes; a subclass you write gets
 * its own class name. Non-enumerable, like `Error.prototype.name`, so it stays out
 * of JSON and spreads. V8 builds the stack header when `stack` is first read, so
 * the name appears there too.
 * @param {Error} error - The error being constructed.
 * @param {string} name - The kit class's name.
 * @param {ClassConstructor} ownClass - The kit class whose constructor is running.
 * @param {ClassConstructor} newTarget - `new.target`: the class being constructed.
 * @returns {void} Does not return a value.
 * @internal
 */
export const nameError = (
    error: Error,
    name: string,
    ownClass: ClassConstructor,
    newTarget: ClassConstructor
): void => {
    Object.defineProperty(error, "name", {
        value:
            newTarget === ownClass || !newTarget.name ? name : newTarget.name,
        writable: true,
        configurable: true,
        enumerable: false,
    });
};
