import type { Metadata } from 'next';
import { LegalDocument } from '@/features/legal/components/legal-document';
import { TERMS_OF_SERVICE } from '@/features/legal/content';

export const metadata: Metadata = { title: 'Điều khoản sử dụng · Educational Arena' };

export default function TermsPage() {
  return <LegalDocument document={TERMS_OF_SERVICE} />;
}
