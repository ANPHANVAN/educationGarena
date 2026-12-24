import type { ReactNode } from 'react';
import { AppShell } from '@/features/shell/components/app-shell';

export default function SystemLayout({ children }: { children: ReactNode }) {
  return <AppShell mode="teacher">{children}</AppShell>;
}
