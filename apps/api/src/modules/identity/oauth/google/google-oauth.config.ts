import type { ConfigService } from '@nestjs/config';
import type { EnvConfig } from '#platform/config/env.schema.js';

export type GoogleOAuthConfig = { clientID: string; clientSecret: string; callbackURL: string };

/** null when the client id/secret are not set: Google sign-in is then reported as unavailable. */
export function readGoogleOAuthConfig(
  config: ConfigService<EnvConfig, true>,
): GoogleOAuthConfig | null {
  const clientID = config.get('GOOGLE_CLIENT_ID', { infer: true });
  const clientSecret = config.get('GOOGLE_CLIENT_SECRET', { infer: true });
  if (!clientID || !clientSecret) return null;
  return { clientID, clientSecret, callbackURL: config.get('GOOGLE_CALLBACK_URL', { infer: true }) };
}
