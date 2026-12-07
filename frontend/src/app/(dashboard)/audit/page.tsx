import { getTranslations } from 'next-intl/server';
import { parsePaging } from '@/lib/api';
import { auditQuery, parseAuditFilters } from '@/lib/audit';
import { serverFetch } from '@/lib/server-fetch';
import type { Paged } from '@/types/api';
import type { AuditEvent } from '@/types/audit';
import { AuditPageClient } from './AuditPageClient';

export const generateMetadata = async () => ({ title: (await getTranslations('audit'))('title') });

type Params = { page?: string; page_size?: string; action?: string; from?: string; to?: string };

export default async function AuditPage({ searchParams }: { searchParams: Params }) {
  const paging = parsePaging(searchParams);
  const filters = parseAuditFilters(searchParams);
  // 403 (no audit.view) -> serverFetch redirects to /books
  const initial = await serverFetch<Paged<AuditEvent>>(`/audit?${auditQuery(paging, filters)}`);
  return <AuditPageClient paging={paging} filters={filters} initial={initial} />;
}