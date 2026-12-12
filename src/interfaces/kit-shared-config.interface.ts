import { IFormatter } from "../types/formatter.type";

/**
 * Global configuration shared by every build and copy of the package.
 * @internal
 */
export interface IKitSharedConfig {
    /**
     * The global formatter, set with `KitHttpErrorConfig.configureFormatter()`.
     * @type {IFormatter | undefined}
     */
    formatter?: IFormatter;

    /**
     * Whether root-class errors are created KitHttpError-based (a formatter is
     * configured) rather than KitGeneralError-based.
     * @type {boolean}
     */
    useKitHttpErrors: boolean;
}
