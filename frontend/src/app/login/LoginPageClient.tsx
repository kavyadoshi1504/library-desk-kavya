'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FormFieldWrapper, inputCls } from '@/components/common/FormFieldWrapper';
import { Button } from '@/components/ui/Button';
import { login } from '@/hooks/useMe';
import { ApiError } from '@/lib/api';
import { landingFor } from '@/lib/permissions';
import { loginSchema, type LoginValues } from '@/lib/schemas';
export function LoginPageClient() {
  const t = useTranslations('login');
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });
  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const me = await login(values);
      router.replace(landingFor(me));
      router.refresh();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : t('failed'));
    }
  });
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-4">
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormFieldWrapper id="email" label={t('email')} error={errors.email?.message}>
          {(a11y) => (
            <input {...a11y} {...register('email')} type="email" autoComplete="username" className={inputCls} />
          )}
        </FormFieldWrapper>
        <FormFieldWrapper id="password" label={t('password')} error={errors.password?.message}>
          {(a11y) => (
            <input
              {...a11y}
              {...register('password')}
              type="password"
              autoComplete="current-password"
              className={inputCls}
            />
          )}
        </FormFieldWrapper>
        {formError && (
          <p role="alert" className="flex items-start gap-1 text-danger">
            <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
            {formError}
          </p>
        )}
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? t('submitting') : t('submit')}
        </Button>
      </form>
    </main>
  );
}
