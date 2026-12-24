import { PERMISSIONS, type SessionUser } from '@educational-arena/shared';

/** Who acts on the bank: identity, center, and whether they review the system bank. */
export type BankActor = {
  userId: string;
  organizationId: string | null;
  canReview: boolean;
};

export function toBankActor(user: SessionUser): BankActor {
  return {
    userId: user.id,
    // Sessions created before `organizationId` joined the snapshot lack the field.
    organizationId: user.organizationId ?? null,
    canReview: user.permissions.includes(PERMISSIONS.BANK_REVIEW),
  };
}
