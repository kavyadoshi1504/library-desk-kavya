import useSWR, { mutate } from 'swr';
import { api, pageQuery, type ApiError } from '@/lib/api';
import type { Paged, Paging } from '@/types/api';
import type { Book, BookInput, IsbnInfo } from '@/types/book';
export const useBooks = (paging: Paging, initial?: Paged<Book>) =>
  useSWR<Paged<Book>, ApiError>(`/books?${pageQuery(paging)}`, api.get<Paged<Book>>, {
    fallbackData: initial,
  });
export const refreshBooks = () =>
  mutate((key) => typeof key === 'string' && key.startsWith('/books'));
export const lookupIsbn = (isbn: string) =>
  api.get<IsbnInfo>(`/books/lookup?isbn=${encodeURIComponent(isbn)}`);
export async function createBook(body: BookInput) {
  const book = await api.post<Book>('/books', body);
  await refreshBooks();
  return book;
}
