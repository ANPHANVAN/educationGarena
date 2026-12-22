export const PASSWORD_RESET_TOKEN_STORE = Symbol('PASSWORD_RESET_TOKEN_STORE');

export type PasswordResetTicket = { userId: string; expiresAt: Date };

/** Keyed by the token hash only; the raw token exists solely in the mailed link. */
export interface PasswordResetTokenStore {
  /** Replaces the user's earlier ticket, so only the newest link works. */
  save(tokenHash: string, ticket: PasswordResetTicket, ttlSeconds: number): Promise<void>;
  /** Removes and returns the ticket atomically; a second call returns null. */
  take(tokenHash: string): Promise<PasswordResetTicket | null>;
}
