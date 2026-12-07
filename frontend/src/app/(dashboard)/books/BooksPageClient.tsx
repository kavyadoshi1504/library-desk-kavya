'use client';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { BookList } from '@/components/books/BookList';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorRetry } from '@/components/common/ErrorRetry';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Pagination } from '@/components/common/Pagination';
import { PermissionGate } from '@/components/common/PermissionGate';
import { buttonCls } from '@/components/ui/Button';
import { useBooks } from '@/hooks/useBooks';
import { pageQuery } from '@/lib/api';
import type { Paged, Paging } from '@/types/api';
import type { Book } from '@/types/book';
export function BooksPageClient({ paging, initial }: { paging: Paging; initial: Paged<Book> }) {
  const t = useTranslations('books');
  const router = useRouter();
  const { data, error, mutate } = useBooks(paging, initial);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <PermissionGate permission="books.edit">
          <Link href="/books/new" className={buttonCls('primary')}>
            <Plus aria-hidden className="size-4" />
            {t('add')}
          </Link>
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
          <BookList books={data.items} />
          <Pagination
            page={data.page}
            pageSize={data.page_size}
            total={data.total}
            onChange={(next) => router.push(`/books?${pageQuery(next)}`)}
          />
        </>
      )}
    </>
  );
}
