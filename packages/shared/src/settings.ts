/** Runtime app setting keys (DB `app_settings`, not boot env). */
export const APP_SETTING_KEYS = {
  PAYWALL_ENABLED: 'paywall.enabled',
  FILES_IMAGE_MAX_BYTES: 'files.image.max_bytes',
} as const;

export type AppSettingKey =
  (typeof APP_SETTING_KEYS)[keyof typeof APP_SETTING_KEYS];

/** Seed / fallback defaults when row missing. */
export const APP_SETTING_DEFAULTS = {
  [APP_SETTING_KEYS.PAYWALL_ENABLED]: false,
  [APP_SETTING_KEYS.FILES_IMAGE_MAX_BYTES]: 10 * 1024 * 1024,
} as const satisfies Record<AppSettingKey, unknown>;
