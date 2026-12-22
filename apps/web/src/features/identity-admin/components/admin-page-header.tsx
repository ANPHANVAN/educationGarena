import type { ReactNode } from 'react';
import { BackLink } from '@/components/back-link';

type AdminPageHeaderProps = {
  backHref: string;
  backLabel: string;
  title: string;
  children?: ReactNode;
};

export function AdminPageHeader({ backHref, backLabel, title, children }: AdminPageHeaderProps) {
  return (
    <header className="flex flex-col gap-2">
      <BackLink href={backHref}>{backLabel}</BackLink>
      <h1 className="break-words text-3xl">{title}</h1>
      {children ? <div className="text-ink-muted">{children}</div> : null}
    </header>
  );
}
