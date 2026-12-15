/**
 * A valid header name: an RFC 9110 `token` (section 5.1). Node's `setHeader`
 * and the Fetch `Headers` class throw on any other name.
 * @internal
 */
export const HEADER_NAME = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;

/**
 * Characters a header value must not contain (RFC 9110 section 5.5): CR and LF
 * would end the header line, and NUL is rejected by Node and by Fetch.
 * @internal
 */
export const FORBIDDEN_HEADER_VALUE = /[\r\n\0]/;
