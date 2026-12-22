import type { ReactNode } from 'react';

export default function BankLayout({ children }: { children: ReactNode }) {
  return <div data-mode="teacher">{children}</div>;
}
