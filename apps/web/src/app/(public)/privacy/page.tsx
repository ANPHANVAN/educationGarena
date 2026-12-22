import type { Metadata } from 'next';
import { LegalDocument } from '@/features/legal/components/legal-document';
import { PRIVACY_POLICY } from '@/features/legal/content';

export const metadata: Metadata = { title: 'Chính sách bảo mật · Educational Arena' };

export default function PrivacyPage() {
  return <LegalDocument document={PRIVACY_POLICY} />;
}
