import useSWR from 'swr';
import { api, type ApiError } from '@/lib/api';
import type { Book, BookInput } from '@/types/book';
import { refreshBooks } from './useBooks';
export const useBook = (id: number, initial?: Book) =>
  useSWR<Book, ApiError>(`/books/${id}`, api.get<Book>, { fallbackData: initial });
export async function updateBook(id: number, body: Partial<BookInput>) {
  const book = await api.patch<Book>(`/books/${id}`, body);
  await refreshBooks();
  return book;
}
export async function deleteBook(id: number) {
  await api.delete(`/books/${id}`);
  await refreshBooks();
}
export async function uploadCover(id: number, file: File) {
  const form = new FormData();
  form.append('file', file);
  const book = await api.post<Book>(`/books/${id}/cover`, form);
  await refreshBooks();
  return book;
}
