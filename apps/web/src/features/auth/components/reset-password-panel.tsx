import Link from 'next/link';
import { FormAlert } from '@/components/ui/form-alert';
import type { PageSearchParams } from '@/lib/search-params';
import { ResetPasswordForm } from './reset-password-form';

/** Reads the link token from search params, so render it inside a Suspense boundary. */
export async function ResetPasswordPanel({ searchParams }: { searchParams: PageSearchParams }) {
  const { token } = await searchParams;
  if (typeof token !== 'string' || token.length === 0) {
    return (
      <FormAlert tone="error">
        Link đặt lại mật khẩu không đầy đủ. Mở lại link trong email, hoặc{' '}
        <Link href="/forgot-password" className="font-medium underline underline-offset-2">
          gửi link mới
        </Link>
        .
      </FormAlert>
    );
  }
  return <ResetPasswordForm token={token} />;
}
