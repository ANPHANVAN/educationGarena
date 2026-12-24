'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { deleteQuestion } from '../api';

export function DeleteQuestionButton({ questionId }: { questionId: string }) {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  async function confirmDelete() {
    setIsDeleting(true);
    setHasFailed(false);
    try {
      await deleteQuestion(questionId);
      router.push('/app/bank');
      router.refresh();
    } catch {
      setHasFailed(true);
      setIsDeleting(false);
    }
  }

  if (!isConfirming) {
    return (
      <Button variant="danger" className="self-start" onClick={() => setIsConfirming(true)}>
        <Trash2 aria-hidden className="size-4" />
        Xóa câu hỏi
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-ink">Xóa câu này khỏi ngân hàng? Không hoàn tác được trên giao diện.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="danger" onClick={confirmDelete} disabled={isDeleting}>
          {isDeleting ? 'Đang xóa…' : 'Xác nhận xóa'}
        </Button>
        <Button variant="secondary" onClick={() => setIsConfirming(false)} disabled={isDeleting}>
          Giữ lại
        </Button>
      </div>
      {hasFailed ? <FormAlert tone="error">Không xóa được. Tải lại trang rồi thử lại.</FormAlert> : null}
    </div>
  );
}
