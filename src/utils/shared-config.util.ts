import { SHARED_CONFIG_KEY } from "../constants/shared-config-key.constant";
import { IKitSharedConfig } from "../interfaces/kit-shared-config.interface";

/**
 * Returns the global configuration, creating it on first use. It lives on
 * `globalThis` under a global symbol, so the ES module build, the CommonJS build
 * and any other copy of the package all read and write the same object.
 * @returns {IKitSharedConfig} The shared configuration.
 * @internal
 */
export const sharedConfig = (): IKitSharedConfig => {
  const holder = globalThis as unknown as {
    [SHARED_CONFIG_KEY]?: IKitSharedConfig;
  };
  // SHARED_CONFIG_KEY is a constant symbol, not input
  // eslint-disable-next-line security/detect-object-injection
  let config = holder[SHARED_CONFIG_KEY];
  if (!config) {
    config = { formatter: undefined, useKitHttpErrors: false };
    // eslint-disable-next-line security/detect-object-injection
    holder[SHARED_CONFIG_KEY] = config;
  }
  return config;
};
