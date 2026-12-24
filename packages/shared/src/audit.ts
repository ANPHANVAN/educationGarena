/** Audit action codes. Persist via AuditPort — not the application logger. */
export const AUDIT_ACTIONS = {
  SETTINGS_UPDATE: 'settings.update',
  IDENTITY_USER_REGISTER: 'identity.user.register',
  IDENTITY_PASSWORD_RESET: 'identity.password.reset',
  IDENTITY_IDENTITY_LINK: 'identity.identity.link',
  IDENTITY_ROLE_GRANT: 'identity.role.grant',
  IDENTITY_ROLE_REVOKE: 'identity.role.revoke',
  IDENTITY_PERMISSION_GRANT: 'identity.permission.grant',
  IDENTITY_PERMISSION_REVOKE: 'identity.permission.revoke',
  IDENTITY_ROLE_PERMISSION_GRANT: 'identity.role_permission.grant',
  IDENTITY_ROLE_PERMISSION_REVOKE: 'identity.role_permission.revoke',
} as const;

export type AuditActionCode = (typeof AUDIT_ACTIONS)[keyof typeof AUDIT_ACTIONS];
