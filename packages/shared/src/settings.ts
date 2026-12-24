/** Runtime app setting keys (DB `app_settings`, not boot env). */
export const APP_SETTING_KEYS = {
  PAYWALL_ENABLED: 'paywall.enabled',
  FILES_IMAGE_MAX_BYTES: 'files.image.max_bytes',
  BANK_INVENTORY_MIN_PER_CELL: 'bank.inventory.min_per_cell',
} as const;

export type AppSettingKey =
  (typeof APP_SETTING_KEYS)[keyof typeof APP_SETTING_KEYS];

/** Seed / fallback defaults when row missing. */
export const APP_SETTING_DEFAULTS = {
  [APP_SETTING_KEYS.PAYWALL_ENABLED]: false,
  [APP_SETTING_KEYS.FILES_IMAGE_MAX_BYTES]: 10 * 1024 * 1024,
  /** Usable questions per topic × level × format cell before the inventory shows it as enough. */
  [APP_SETTING_KEYS.BANK_INVENTORY_MIN_PER_CELL]: 5,
} as const satisfies Record<AppSettingKey, unknown>;
