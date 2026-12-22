'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { logout } from '../api';

export function LogoutButton() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function endSession() {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      router.replace('/login');
      router.refresh();
    }
  }

  return (
    <Button variant="secondary" onClick={endSession} disabled={isLoggingOut}>
      <LogOut aria-hidden className="size-4" />
      Đăng xuất
    </Button>
  );
}
