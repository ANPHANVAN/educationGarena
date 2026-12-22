import Link from 'next/link';
import { AuthCard } from '@/components/auth-card';
import { DISCLAIMER_TEXT } from '@/components/site-footer';
import { AuthDivider, GoogleSignInLink } from '@/features/auth/components/google-sign-in';
import { RegisterForm } from '@/features/auth/components/register-form';

export default function RegisterPage() {
  return (
    <AuthCard
      title="Tạo tài khoản"
      description={DISCLAIMER_TEXT}
      footer={
        <>
          Đã có tài khoản?{' '}
          <Link href="/login" className="font-medium text-primary underline underline-offset-2">
            Đăng nhập
          </Link>
        </>
      }
    >
      <RegisterForm />
      <AuthDivider />
      <GoogleSignInLink label="Đăng ký với Google" />
    </AuthCard>
  );
}
