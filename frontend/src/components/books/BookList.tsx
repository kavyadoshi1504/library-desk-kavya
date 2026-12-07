import type { Book } from '@/types/book';
import { BookCard } from './BookCard';
export function BookList({ books }: { books: Book[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {books.map((book) => (
        <li key={book.id}>
          <BookCard book={book} />
        </li>
      ))}
    </ul>
  );
}
