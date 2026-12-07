import { getTranslations } from 'next-intl/server';
import { pageQuery, parsePaging } from '@/lib/api';
import { serverFetch } from '@/lib/server-fetch';
import type { Paged } from '@/types/api';
import type { LoanRow } from '@/types/loan';
import { LoansPageClient } from './LoansPageClient';
export const generateMetadata = async () => ({ title: (await getTranslations('loans'))('title') });
export default async function LoansPage({ searchParams }: { searchParams: { page?: string; page_size?: string } }) {
  const paging = parsePaging(searchParams);
  const initial = await serverFetch<Paged<LoanRow>>(`/loans?${pageQuery(paging)}`);
  return <LoansPageClient paging={paging} initial={initial} />;
}
