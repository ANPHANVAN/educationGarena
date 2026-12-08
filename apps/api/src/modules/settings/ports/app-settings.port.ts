export const APP_SETTINGS = Symbol('APP_SETTINGS');

export type StoredSetting =
  | { found: false }
  | { found: true; value: unknown };

export interface AppSettingsPort {
  get<T = unknown>(key: string): Promise<T | null>;
  getOrDefault<T>(key: string, defaultValue: T): Promise<T>;
  /** Stored row only. `found: false` does not apply seed defaults. */
  getStored(key: string): Promise<StoredSetting>;
  set(key: string, value: unknown): Promise<void>;
}
