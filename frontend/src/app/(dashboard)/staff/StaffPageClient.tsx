'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorRetry } from '@/components/common/ErrorRetry';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Pagination } from '@/components/common/Pagination';
import { AddStaffForm } from '@/components/staff/AddStaffForm';
import { StaffTable } from '@/components/staff/StaffTable';
import { useMe } from '@/hooks/useMe';
import { useUsers } from '@/hooks/useUsers';
import { pageQuery } from '@/lib/api';
import type { Paged, Paging } from '@/types/api';
import type { StaffUser } from '@/types/user';

export function StaffPageClient({ paging, initial }: { paging: Paging; initial: Paged<StaffUser> }) {
  const t = useTranslations('staff');
  const router = useRouter();
  const { data: me } = useMe();
  const { data, error, mutate } = useUsers(paging, initial);

  return (
    <>
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      <AddStaffForm />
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
          <StaffTable items={data.items} meId={me?.id} />
          <Pagination
            page={data.page}
            pageSize={data.page_size}
            total={data.total}
            onChange={(next) => router.push(`/staff?${pageQuery(next)}`)}
          />
        </>
      )}
    </>
  );
}