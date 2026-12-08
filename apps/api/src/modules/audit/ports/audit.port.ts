export const AUDIT_PORT = Symbol('AUDIT_PORT');

export type AuditEntry = {
  occurredAt: Date;
  actorUserId: string | null;
  actionCode: string;
  entityType: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
  requestId?: string | null;
};

export interface AuditPort {
  record(entry: AuditEntry): Promise<void>;
}
