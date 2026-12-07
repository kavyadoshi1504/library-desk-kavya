'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FormFieldWrapper, inputCls } from '@/components/common/FormFieldWrapper';
import { Button } from '@/components/ui/Button';
import { createUser } from '@/hooks/useUsers';
import { applyServerError, staffSchema, type StaffFormValues } from '@/lib/schemas';
import { STAFF_ROLES } from '@/types/user';

const FIELDS = ['email', 'password', 'role'];

export function AddStaffForm() {
  const t = useTranslations('staff');
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StaffFormValues>({
    resolver: zodResolver(staffSchema),
    defaultValues: { email: '', password: '', role: 'librarian' },
  });

  const onSubmit = handleSubmit(async (v) => {
    setFormError(null);
    try {
      await createUser(v);
      reset();
    } catch (err) {
      setFormError(applyServerError(err, setError, FIELDS));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-md border border-border p-4">
      <h2 className="text-lg font-semibold">{t('add')}</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormFieldWrapper id="staff-email" label={t('email')} error={errors.email?.message}>
          {(a11y) => <input {...a11y} {...register('email')} type="email" autoComplete="off" className={inputCls} />}
        </FormFieldWrapper>
        <FormFieldWrapper
          id="staff-password"
          label={t('password')}
          hint={t('passwordHint')}
          error={errors.password?.message}
        >
          {(a11y) => (
            <input {...a11y} {...register('password')} type="password" autoComplete="new-password" className={inputCls} />
          )}
        </FormFieldWrapper>
        <FormFieldWrapper id="staff-role" label={t('role')} error={errors.role?.message}>
          {(a11y) => (
            <select {...a11y} {...register('role')} className={inputCls}>
              {STAFF_ROLES.map((r) => (
                <option key={r} value={r}>
                  {t(r)}
                </option>
              ))}
            </select>
          )}
        </FormFieldWrapper>
      </div>
      {formError && (
        <p role="alert" className="flex items-start gap-1 text-danger">
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {formError}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? t('saving') : t('submit')}
      </Button>
    </form>
  );
}