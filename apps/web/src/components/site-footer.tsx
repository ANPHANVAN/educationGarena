import Link from 'next/link';

export const DISCLAIMER_TEXT =
  'Educational Arena là sản phẩm luyện tập và thi thử độc lập, không thuộc Bộ Giáo dục và Đào tạo. Đề luyện được soạn theo cấu trúc đề TN THPT, không phải đề thi chính thức.';

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-6 py-6 text-xs text-ink-subtle sm:flex-row sm:items-start sm:justify-between">
        <p className="max-w-2xl">{DISCLAIMER_TEXT}</p>
        <nav aria-label="Pháp lý" className="flex shrink-0 gap-4">
          <Link href="/terms" className="text-primary underline-offset-2 hover:underline">
            Điều khoản sử dụng
          </Link>
          <Link href="/privacy" className="text-primary underline-offset-2 hover:underline">
            Chính sách bảo mật
          </Link>
        </nav>
      </div>
    </footer>
  );
}
