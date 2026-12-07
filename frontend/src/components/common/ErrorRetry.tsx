'use client';
import { AlertTriangle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
export function ErrorRetry({ message, onRetry }: { message: string; onRetry: () => void }) {
  const t = useTranslations('common');
  return (
    <div role="alert" className="space-y-3 rounded-md border border-danger p-4">
      <p className="flex items-start gap-2 font-medium text-danger">
        <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0" />
        {message}
      </p>
      <Button variant="secondary" onClick={onRetry}>
        {t('retry')}
      </Button>
    </div>
  );
}
export function RouteError({ reset }: { reset: () => void }) {
  const t = useTranslations('common');
  return <ErrorRetry message={t('errorTitle')} onRetry={reset} />;
}
