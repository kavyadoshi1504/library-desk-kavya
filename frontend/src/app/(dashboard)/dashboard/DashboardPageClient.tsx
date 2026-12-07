'use client';

import { useTranslations } from 'next-intl';
import { DashboardSummary } from '@/components/dashboard/DashboardSummary';
import { ErrorRetry } from '@/components/common/ErrorRetry';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { useDashboard } from '@/hooks/useDashboard';
import type { Dashboard } from '@/types/dashboard';

export function DashboardPageClient({ initial }: { initial: Dashboard }) {
  const t = useTranslations('dashboard');
  const { data, error, mutate } = useDashboard(initial);
  return (
    <>
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="text-muted">{t('intro')}</p>
      </div>
      {!data ? (
        error ? (
          <ErrorRetry message={error.message} onRetry={() => mutate()} />
        ) : (
          <LoadingSkeleton />
        )
      ) : (
        <DashboardSummary data={data} />
      )}
    </>
  );
}