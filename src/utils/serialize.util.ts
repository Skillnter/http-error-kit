import { getStatusClass, isClientError } from "http-response-status-code";
import {
  FORBIDDEN_HEADER_VALUE,
  HEADER_NAME,
} from "../constants/header-syntax.constant";

/**
 * Whether a value is a status code number in 100–599. Unlike HRSC's helpers,
 * which also accept strings such as `"404"`, it requires a number, because the
 * result is sent as the response status.
 * @param {unknown} value - The value to check.
 * @returns {boolean} True for an integer from 100 to 599.
 */
export const isStatusCode = (value: unknown): value is number =>
  typeof value === "number" && getStatusClass(value) !== undefined;

/**
 * Whether a value is a 4xx status code number.
 * @param {unknown} value - The value to check.
 * @returns {boolean} True for an integer from 400 to 499.
 */
export const isClientStatusCode = (value: unknown): value is number =>
  typeof value === "number" && isClientError(value);

/**
 * The entries of a headers object that can be sent: a valid header name and a
 * string value without CR, LF or NUL. Anything else is dropped, including a
 * value that isn't a plain object, so a bad header can't make the server throw
 * while it answers an error.
 * @param {unknown} value - The headers object.
 * @returns {Record<string, string>} The headers that can be sent.
 */
export const stringHeaders = (value: unknown): Record<string, string> => {
  const headers: Record<string, string> = {};
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    for (const [name, header] of Object.entries(value)) {
      if (
        typeof header === "string" &&
        HEADER_NAME.test(name) &&
        !FORBIDDEN_HEADER_VALUE.test(header)
      ) {
        // A header name (a token) from the error's own keys; assigning a string
        // to __proto__ is a no-op, so it can't change the prototype
        // eslint-disable-next-line security/detect-object-injection
        headers[name] = header;
      }
    }
  }
  return headers;
};
