import Link from 'next/link';
import { AuthCard } from '@/components/auth-card';
import { LoginForm } from '@/features/auth/components/login-form';

export default function LoginPage() {
  return (
    <AuthCard
      title="Đăng nhập"
      footer={
        <>
          Chưa có tài khoản?{' '}
          <Link href="/register" className="font-medium text-primary underline underline-offset-2">
            Tạo tài khoản
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthCard>
  );
}
