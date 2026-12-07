'use client';
import { Download } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorRetry } from '@/components/common/ErrorRetry';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Pagination } from '@/components/common/Pagination';
import { PermissionGate } from '@/components/common/PermissionGate';
import { LoanTable } from '@/components/loans/LoanTable';
import { buttonCls } from '@/components/ui/Button';
import { useLoans } from '@/hooks/useLoans';
import { useMe } from '@/hooks/useMe';
import { pageQuery } from '@/lib/api';
import { hasPermission } from '@/lib/permissions';
import type { Paged, Paging } from '@/types/api';
import type { LoanRow } from '@/types/loan';
export function LoansPageClient({ paging, initial }: { paging: Paging; initial: Paged<LoanRow> }) {
  const t = useTranslations('loans');
  const router = useRouter();
  const { data: me } = useMe();
  const { data, error, mutate } = useLoans(paging, initial);
  const canManage = hasPermission(me, 'loans.manage');
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{canManage ? t('title') : t('titleMine')}</h1>
        <PermissionGate permission="loans.manage">
          <a href="/api/v1/export/loans.xlsx" className={buttonCls('secondary')}>
            <Download aria-hidden className="size-4" />
            {t('export')}
          </a>
        </PermissionGate>
      </div>
      {!data ? (
        error ? (
          <ErrorRetry message={error.message} onRetry={() => mutate()} />
        ) : (
          <LoadingSkeleton />
        )
      ) : data.total === 0 ? (
        <EmptyState message={t('empty')} />
      ) : (
        <>
          <LoanTable loans={data.items} canManage={canManage} />
          <Pagination
            page={data.page}
            pageSize={data.page_size}
            total={data.total}
            onChange={(next) => router.push(`/loans?${pageQuery(next)}`)}
          />
        </>
      )}
    </>
  );
}
