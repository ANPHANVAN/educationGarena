export const APP_SETTINGS = Symbol('APP_SETTINGS');

export interface AppSettingsPort {
  get<T = unknown>(key: string): Promise<T | null>;
  getOrDefault<T>(key: string, defaultValue: T): Promise<T>;
}
