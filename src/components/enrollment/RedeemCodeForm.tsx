'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Ticket } from 'lucide-react';
import { enrollmentCodeSchema, type EnrollmentCodeFormValues } from '@/lib/validations/enrollment-code';
import { enrollmentCodesApi } from '@/lib/api/services';
import { useToast } from '@/lib/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { Enrollment } from '@/types';

interface RedeemCodeFormProps {
  onRedeemed?: (enrollment: Enrollment) => void;
}

export function RedeemCodeForm({ onRedeemed }: RedeemCodeFormProps) {
  const toast = useToast();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EnrollmentCodeFormValues>({
    resolver: zodResolver(enrollmentCodeSchema),
    defaultValues: { code: '' },
    mode: 'onSubmit',
  });

  const onSubmit = async ({ code }: EnrollmentCodeFormValues) => {
    try {
      const enrollment = await enrollmentCodesApi.redeem(code);
      reset();
      toast.success({
        title: 'Course unlocked!',
        description: `You are now enrolled in ${enrollment.course?.title ?? 'the course'}.`,
      });
      onRedeemed?.(enrollment);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'This code could not be redeemed.';
      setError('code', { type: 'server', message });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <div className="flex-1 max-w-sm">
        <label htmlFor="enrollment-code" className="label">
          <span className="flex items-center gap-1.5">
            <Ticket className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
            Have an enrollment code?
          </span>
        </label>
        <input
          id="enrollment-code"
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="e.g. GIFT-2026"
          aria-invalid={!!errors.code}
          aria-describedby={errors.code ? 'enrollment-code-error' : undefined}
          className={cn('input', errors.code && 'border-red-400 bg-red-50/40 focus:border-red-400')}
          {...register('code')}
        />
        {errors.code && (
          <p id="enrollment-code-error" className="mt-1 text-xs text-red-600" role="alert">
            {errors.code.message}
          </p>
        )}
      </div>
      <button type="submit" disabled={isSubmitting} className="btn-primary sm:mt-[1.6rem]">
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Redeeming…
          </>
        ) : (
          'Redeem code'
        )}
      </button>
    </form>
  );
}
