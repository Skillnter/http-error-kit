/**
 * Members a `details` object can't overwrite in a Problem Details body.
 */
export const PROBLEM_DETAILS_MEMBERS = new Set([
    "type",
    "title",
    "status",
    "detail",
    "instance",
]);
