import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithIntl } from '@/test/render';
import type { Book } from '@/types/book';
import { BookList } from './BookList';
const book = (id: number, title: string, extra: Partial<Book> = {}): Book => ({
  id,
  isbn: null,
  title,
  authors: ['Frank Herbert'],
  category: null,
  total_copies: 1,
  cover_path: null,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  ...extra,
});
describe('BookList', () => {
  it('shows every book as a link to its page', () => {
    renderWithIntl(<BookList books={[book(1, 'Dune'), book(2, 'Emma')]} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Dune' }).getAttribute('href')).toBe('/books/1');
  });
  it('writes the copy count in words', () => {
    renderWithIntl(<BookList books={[book(1, 'Dune', { total_copies: 3 })]} />);
    expect(screen.getByText(/3 copies/)).toBeTruthy();
  });
  it('has no image when there is no cover', () => {
    renderWithIntl(<BookList books={[book(1, 'Dune')]} />);
    expect(screen.queryByRole('img')).toBeNull();
  });
});
