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
  BANK_QUESTION_UPDATE: 'bank.question.update',
  BANK_QUESTION_PUBLISH: 'bank.question.publish',
  BANK_QUESTION_SUBMIT_REVIEW: 'bank.question.submit_review',
  BANK_QUESTION_APPROVE: 'bank.question.approve',
  BANK_QUESTION_REJECT: 'bank.question.reject',
  BANK_QUESTION_ARCHIVE: 'bank.question.archive',
  BANK_QUESTION_UNARCHIVE: 'bank.question.unarchive',
  BANK_QUESTION_OWNERSHIP_CHANGE: 'bank.question.ownership_change',
} as const;

export type AuditActionCode = (typeof AUDIT_ACTIONS)[keyof typeof AUDIT_ACTIONS];
