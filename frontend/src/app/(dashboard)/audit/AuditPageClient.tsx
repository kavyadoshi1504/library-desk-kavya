'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { AuditFilterForm } from '@/components/audit/AuditFilterForm';
import { AuditTable } from '@/components/audit/AuditTable';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorRetry } from '@/components/common/ErrorRetry';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Pagination } from '@/components/common/Pagination';
import { useAudit } from '@/hooks/useAudit';
import { auditPageQuery } from '@/lib/audit';
import type { Paged, Paging } from '@/types/api';
import type { AuditEvent, AuditFilters } from '@/types/audit';

export function AuditPageClient({
  paging,
  filters,
  initial,
}: {
  paging: Paging;
  filters: AuditFilters;
  initial: Paged<AuditEvent>;
}) {
  const t = useTranslations('audit');
  const router = useRouter();
  const { data, error, mutate } = useAudit(paging, filters, initial);
  const go = (p: Paging, f: AuditFilters) => router.push(`/audit?${auditPageQuery(p, f)}`);

  return (
    <>
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="text-muted">{t('intro')}</p>
      </div>
      <AuditFilterForm
        key={JSON.stringify(filters)}
        value={filters}
        onApply={(next) => go({ page: 1, pageSize: paging.pageSize }, next)}
      />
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
          <AuditTable events={data.items} />
          <Pagination
            page={data.page}
            pageSize={data.page_size}
            total={data.total}
            onChange={(next) => go(next, filters)}
          />
        </>
      )}
    </>
  );
}