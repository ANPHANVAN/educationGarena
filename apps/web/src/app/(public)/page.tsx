import Link from 'next/link';
import { buttonClassName } from '@/components/ui/button';

export default function LandingPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 px-6 py-16">
      <h1 className="text-3xl">Luyện đề Toán theo cấu trúc đề TN THPT</h1>
      <p className="max-w-3xl text-lg text-ink-muted">
        Giáo viên dựng ma trận, sinh đề và khóa đề cho lớp. Học sinh làm bài trên máy theo bố cục thi
        trắc nghiệm trên máy tính, xem điểm và lời giải sau khi nộp.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <Link href="/register" className={buttonClassName('primary')}>
          Tạo tài khoản
        </Link>
        <Link href="/login" className="text-sm font-medium text-primary underline underline-offset-2">
          Đã có tài khoản? Đăng nhập
        </Link>
      </div>
    </main>
  );
}
