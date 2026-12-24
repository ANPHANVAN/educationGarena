import { BackLink } from '@/components/back-link';

export default function BankNotFound() {
  return (
    <section className="flex flex-col gap-4">
      <BackLink href="/app/bank">Về ngân hàng câu hỏi</BackLink>
      <h1 className="text-3xl">Không tìm thấy câu hỏi</h1>
      <p className="max-w-prose text-ink-muted">Câu hỏi đã bị xóa, hoặc bạn không có quyền xem câu này.</p>
    </section>
  );
}
