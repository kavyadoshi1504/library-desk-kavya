import { notFound } from 'next/navigation';
import { serverFetch } from '@/lib/server-fetch';
import type { Book } from '@/types/book';
import { BookDetailClient } from './BookDetailClient';
export default async function BookPage({ params }: { params: { id: string } }) {
  if (!/^\d+$/.test(params.id)) notFound();
  const book = await serverFetch<Book>(`/books/${params.id}`);
  return <BookDetailClient id={book.id} initial={book} />;
}
