'use client';

import { useOptimistic, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { ERROR_CODES } from '@educational-arena/shared';
import { FormAlert } from '@/components/ui/form-alert';
import { ApiError } from '@/lib/api';
import {
  grantRolePermission,
  grantUserPermission,
  grantUserRole,
  revokeRolePermission,
  revokeUserPermission,
  revokeUserRole,
} from '../api';

export type AccessTarget =
  | { kind: 'user-role'; userId: string }
  | { kind: 'user-permission'; userId: string }
  | { kind: 'role-permission'; roleCode: string };

export type AccessToggleItem = {
  code: string;
  label: string;
  description?: string;
  note?: string;
  groupLabel?: string;
  isGranted: boolean;
  /** Set when the actor may not change this item; shown next to the disabled checkbox. */
  lockedReason: string | null;
};

type AccessToggleListProps = { target: AccessTarget; items: AccessToggleItem[] };
type Feedback = { tone: 'success' | 'error'; message: string } | null;

function applyAccessChange(target: AccessTarget, code: string, shouldGrant: boolean) {
  switch (target.kind) {
    case 'user-role':
      return shouldGrant ? grantUserRole(target.userId, code) : revokeUserRole(target.userId, code);
    case 'user-permission':
      return shouldGrant
        ? grantUserPermission(target.userId, code)
        : revokeUserPermission(target.userId, code);
    case 'role-permission':
      return shouldGrant
        ? grantRolePermission(target.roleCode, code)
        : revokeRolePermission(target.roleCode, code);
  }
}

function toErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return 'Không lưu được. Thử lại sau ít phút.';
  switch (error.code) {
    case ERROR_CODES.AUTH_FORBIDDEN:
      return 'Tài khoản của bạn không đủ quyền cho thay đổi này.';
    case ERROR_CODES.CONFLICT:
      return 'Vai trò quản trị luôn phải giữ quyền này.';
    case ERROR_CODES.NOT_FOUND:
      return 'Mục này không còn tồn tại. Tải lại trang để xem dữ liệu mới.';
    default:
      return 'Không lưu được. Thử lại sau ít phút.';
  }
}

function groupItems(items: AccessToggleItem[]) {
  const groups = new Map<string, AccessToggleItem[]>();
  for (const item of items) {
    const groupLabel = item.groupLabel ?? '';
    groups.set(groupLabel, [...(groups.get(groupLabel) ?? []), item]);
  }
  return [...groups.entries()];
}

export function AccessToggleList({ target, items }: AccessToggleListProps) {
  const router = useRouter();
  const [isSaving, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [optimisticGrants, setOptimisticGrant] = useOptimistic(
    new Map(items.map((item) => [item.code, item.isGranted])),
    (grants, change: { code: string; isGranted: boolean }) =>
      new Map(grants).set(change.code, change.isGranted),
  );

  function toggleItem(item: AccessToggleItem, shouldGrant: boolean) {
    setFeedback(null);
    startTransition(async () => {
      setOptimisticGrant({ code: item.code, isGranted: shouldGrant });
      try {
        await applyAccessChange(target, item.code, shouldGrant);
        setFeedback({
          tone: 'success',
          message: `${shouldGrant ? 'Đã cấp' : 'Đã thu'} ${item.label}.`,
        });
        router.refresh();
      } catch (error) {
        setFeedback({ tone: 'error', message: toErrorMessage(error) });
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {groupItems(items).map(([groupLabel, groupItemsList]) => (
        <fieldset key={groupLabel} className="flex flex-col gap-2">
          {groupLabel ? (
            <legend className="mb-2 text-sm font-semibold text-ink-muted">{groupLabel}</legend>
          ) : null}
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {groupItemsList.map((item) => {
              const isChecked = optimisticGrants.get(item.code) ?? item.isGranted;
              const isDisabled = isSaving || item.lockedReason !== null;
              return (
                <li key={item.code}>
                  <label
                    className={`flex min-h-11 items-start gap-3 px-4 py-3 ${
                      isDisabled ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-sunken'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="mt-1 size-5 shrink-0 accent-primary"
                      checked={isChecked}
                      disabled={isDisabled}
                      onChange={(event) => toggleItem(item, event.target.checked)}
                    />
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-medium text-ink">{item.label}</span>
                        <code className="font-mono text-xs text-ink-subtle">{item.code}</code>
                      </span>
                      {item.description ? (
                        <span className="text-sm text-ink-muted">{item.description}</span>
                      ) : null}
                      {item.note ? <span className="text-xs text-ink-subtle">{item.note}</span> : null}
                      {item.lockedReason ? (
                        <span className="flex items-center gap-1 text-xs text-ink-subtle">
                          <Lock aria-hidden className="size-3.5" />
                          {item.lockedReason}
                        </span>
                      ) : null}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}
      <div aria-live="polite">
        {feedback ? <FormAlert tone={feedback.tone}>{feedback.message}</FormAlert> : null}
      </div>
    </div>
  );
}
