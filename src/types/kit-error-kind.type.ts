/**
 * The two kinds of kit error: `"http"` (KitHttpError-based, formatter-aware) and
 * `"general"` (KitGeneralError-based, fixed shape).
 * @internal
 */
export type KitErrorKind = "http" | "general";
