import { getTranslations } from 'next-intl/server';
import { pageQuery, parsePaging } from '@/lib/api';
import { serverFetch } from '@/lib/server-fetch';
import type { Paged } from '@/types/api';
import type { Book } from '@/types/book';
import { BooksPageClient } from './BooksPageClient';
export const generateMetadata = async () => ({ title: (await getTranslations('books'))('title') });
export default async function BooksPage({ searchParams }: { searchParams: { page?: string; page_size?: string } }) {
  const paging = parsePaging(searchParams);
  const initial = await serverFetch<Paged<Book>>(`/books?${pageQuery(paging)}`);
  return <BooksPageClient paging={paging} initial={initial} />;
}
