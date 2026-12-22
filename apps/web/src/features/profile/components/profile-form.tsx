'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { updateProfileSchema, type UpdateProfileInput } from '@educational-arena/shared';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { TextField } from '@/components/ui/text-field';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { updateProfile } from '../api';

type ProfileFormValues = z.input<typeof updateProfileSchema>;
type SubmitStatus = 'idle' | 'saved' | 'failed';

export function ProfileForm({ displayName }: { displayName: string }) {
  const router = useRouter();
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues, unknown, UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { displayName },
  });

  async function saveProfile(values: UpdateProfileInput) {
    setStatus('idle');
    try {
      const { user } = await updateProfile(values);
      reset({ displayName: user.displayName });
      setStatus('saved');
      router.refresh();
    } catch (error) {
      if (!applyApiFieldErrors(error, setError)) setStatus('failed');
    }
  }

  return (
    <form onSubmit={handleSubmit(saveProfile)} noValidate className="flex flex-col gap-4">
      <TextField
        label="Tên hiển thị"
        autoComplete="name"
        error={errors.displayName?.message}
        {...register('displayName', { onChange: () => setStatus('idle') })}
      />
      {status === 'saved' ? <FormAlert tone="success">Đã lưu tên hiển thị.</FormAlert> : null}
      {status === 'failed' ? (
        <FormAlert tone="error">Không lưu được. Thử lại sau ít phút.</FormAlert>
      ) : null}
      <Button type="submit" disabled={isSubmitting || !isDirty} className="self-start">
        {isSubmitting ? 'Đang lưu…' : 'Lưu tên hiển thị'}
      </Button>
    </form>
  );
}
