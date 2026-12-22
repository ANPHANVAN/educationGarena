import type { ReactNode } from 'react';

type AuthCardProps = { title: string; description?: ReactNode; children: ReactNode; footer?: ReactNode };

/** Narrow single-form layout shared by login, register and password screens. */
export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl">{title}</h1>
        {description ? <p className="text-sm text-ink-muted">{description}</p> : null}
      </div>
      <div className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-6">{children}</div>
      {footer ? <div className="text-sm text-ink-muted">{footer}</div> : null}
    </main>
  );
}
