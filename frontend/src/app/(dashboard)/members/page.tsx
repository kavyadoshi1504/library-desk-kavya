import { getTranslations } from 'next-intl/server';
import { pageQuery, parsePaging } from '@/lib/api';
import { serverFetch } from '@/lib/server-fetch';
import type { Paged } from '@/types/api';
import type { Member } from '@/types/member';
import { MembersPageClient } from './MembersPageClient';
export const generateMetadata = async () => ({ title: (await getTranslations('members'))('title') });
export default async function MembersPage({ searchParams }: { searchParams: { page?: string; page_size?: string } }) {
  const paging = parsePaging(searchParams);
  const initial = await serverFetch<Paged<Member>>(`/members?${pageQuery(paging)}`);
  return <MembersPageClient paging={paging} initial={initial} />;
}
