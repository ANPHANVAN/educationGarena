import { describe, expect, it } from 'vitest';
import { AUDIT_ACTIONS } from './audit.js';

describe('AUDIT_ACTIONS', () => {
  it('uses stable dotted codes', () => {
    expect(AUDIT_ACTIONS.SETTINGS_UPDATE).toBe('settings.update');
    expect(AUDIT_ACTIONS.IDENTITY_USER_REGISTER).toBe('identity.user.register');
    expect(AUDIT_ACTIONS.IDENTITY_ROLE_GRANT).toBe('identity.role.grant');
    expect(AUDIT_ACTIONS.IDENTITY_PERMISSION_GRANT).toBe('identity.permission.grant');
    expect(AUDIT_ACTIONS.IDENTITY_ROLE_REVOKE).toBe('identity.role.revoke');
    expect(AUDIT_ACTIONS.IDENTITY_PERMISSION_REVOKE).toBe('identity.permission.revoke');
    expect(AUDIT_ACTIONS.IDENTITY_PASSWORD_RESET).toBe('identity.password.reset');
    expect(AUDIT_ACTIONS.IDENTITY_IDENTITY_LINK).toBe('identity.identity.link');
    expect(AUDIT_ACTIONS.IDENTITY_ROLE_PERMISSION_GRANT).toBe('identity.role_permission.grant');
    expect(AUDIT_ACTIONS.IDENTITY_ROLE_PERMISSION_REVOKE).toBe('identity.role_permission.revoke');
    expect(AUDIT_ACTIONS.BANK_QUESTION_SUBMIT_REVIEW).toBe('bank.question.submit_review');
    expect(AUDIT_ACTIONS.BANK_QUESTION_OWNERSHIP_CHANGE).toBe('bank.question.ownership_change');
  });
});
