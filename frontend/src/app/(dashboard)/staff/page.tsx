import { getTranslations } from 'next-intl/server';
import { pageQuery, parsePaging } from '@/lib/api';
import { serverFetch } from '@/lib/server-fetch';
import type { Paged } from '@/types/api';
import type { StaffUser } from '@/types/user';
import { StaffPageClient } from './StaffPageClient';

export const generateMetadata = async () => ({ title: (await getTranslations('staff'))('title') });

export default async function StaffPage({ searchParams }: { searchParams: { page?: string; page_size?: string } }) {
  const paging = parsePaging(searchParams);
  // 403 (no users.manage) -> serverFetch redirects to /books
  const initial = await serverFetch<Paged<StaffUser>>(`/users?${pageQuery(paging)}`);
  return <StaffPageClient paging={paging} initial={initial} />;
}