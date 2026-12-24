import { BackLink } from './back-link';

/** Shown when the session lacks the screen's permission; the API enforces the same check. */
export function AccessDenied({ title }: { title: string }) {
  return (
    <section className="flex flex-col gap-4">
      <BackLink href="/app" label="Về trang chính" />
      <h1 className="text-3xl">{title}</h1>
      <p className="max-w-prose text-ink-muted">
        Tài khoản của bạn chưa được cấp quyền dùng chức năng này.
      </p>
    </section>
  );
}
