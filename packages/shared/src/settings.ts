/** Runtime app setting keys (DB `app_settings`, not boot env). */
export const APP_SETTING_KEYS = {
  PAYWALL_ENABLED: 'paywall.enabled',
} as const;

export type AppSettingKey =
  (typeof APP_SETTING_KEYS)[keyof typeof APP_SETTING_KEYS];

/** Seed / fallback defaults when row missing. */
export const APP_SETTING_DEFAULTS = {
  [APP_SETTING_KEYS.PAYWALL_ENABLED]: false,
} as const satisfies Record<AppSettingKey, unknown>;
