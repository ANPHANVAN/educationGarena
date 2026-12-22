import { FormAlert } from '@/components/ui/form-alert';
import type { PageSearchParams } from '@/lib/search-params';
import { findLoginNotice } from '../login-notices';

/** Reads request search params, so render it inside a Suspense boundary. */
export async function LoginNotice({ searchParams }: { searchParams: PageSearchParams }) {
  const notice = findLoginNotice(await searchParams);
  return notice ? <FormAlert tone={notice.tone}>{notice.message}</FormAlert> : null;
}
