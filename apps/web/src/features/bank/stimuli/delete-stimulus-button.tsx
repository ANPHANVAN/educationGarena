'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { ApiError } from '@/lib/api';
import { deleteStimulus } from '../api';

export function DeleteStimulusButton({ stimulusId }: { stimulusId: string }) {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  async function confirmDelete() {
    setIsDeleting(true);
    setFailure(null);
    try {
      await deleteStimulus(stimulusId);
      router.push('/app/bank/stimuli');
      router.refresh();
    } catch (error) {
      setFailure(
        error instanceof ApiError && error.status === 409
          ? error.message
          : 'Không xóa được. Tải lại trang rồi thử lại.',
      );
      setIsDeleting(false);
    }
  }

  if (!isConfirming) {
    return (
      <Button variant="danger" className="self-start" onClick={() => setIsConfirming(true)}>
        <Trash2 aria-hidden className="size-4" />
        Xóa ngữ liệu
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-ink">Xóa ngữ liệu này? Không hoàn tác được trên giao diện.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="danger" onClick={confirmDelete} disabled={isDeleting}>
          {isDeleting ? 'Đang xóa…' : 'Xác nhận xóa'}
        </Button>
        <Button variant="secondary" onClick={() => setIsConfirming(false)} disabled={isDeleting}>
          Giữ lại
        </Button>
      </div>
      {failure ? <FormAlert tone="error">{failure}</FormAlert> : null}
    </div>
  );
}
