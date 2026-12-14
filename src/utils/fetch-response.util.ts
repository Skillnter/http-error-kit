import { stringHeaders } from "./serialize.util";

/**
 * Whether a response body has the three required RFC 9457 Problem Details members.
 * @param {unknown} body - The response body.
 * @returns {boolean} True if the body has `type`, `title` and `status`.
 * @internal
 */
export const isProblemDetailsBody = (body: unknown): boolean =>
  typeof body === "object" &&
  body !== null &&
  "type" in body &&
  "title" in body &&
  "status" in body;

/**
 * Builds a Fetch API `Response` for an error body: JSON, with the Problem Details
 * content type when the body is Problem Details, then the error's headers, then
 * the caller's. Error headers that can't be sent (an invalid name, a value with
 * CR, LF or NUL) are left out, as `serializeKitError` does, so building the
 * error response never throws because of them.
 * @param {unknown} body - The body, sent as JSON.
 * @param {number} status - The status code.
 * @param {Record<string, string> | undefined} errorHeaders - The error's headers.
 * @param {ResponseInit} [init] - The caller's options; its headers win.
 * @returns {Response} The response.
 * @throws {ReferenceError} If the runtime has no global `Response`.
 * @internal
 */
export const toFetchResponse = (
  body: unknown,
  status: number,
  errorHeaders: Record<string, string> | undefined,
  init?: ResponseInit,
): Response => {
  if (typeof Response === "undefined") {
    throw new ReferenceError(
      "Response is not defined in this environment. Ensure global fetch/Response is available (Node.js 18+ or a polyfill).",
    );
  }

  const headers = new Headers();
  headers.set(
    "Content-Type",
    isProblemDetailsBody(body)
      ? "application/problem+json"
      : "application/json",
  );
  for (const extra of [stringHeaders(errorHeaders), init?.headers]) {
    if (extra) {
      new Headers(extra).forEach((value, key) => {
        headers.set(key, value);
      });
    }
  }

  return new Response(JSON.stringify(body), {
    ...init,
    status,
    headers,
  });
};
