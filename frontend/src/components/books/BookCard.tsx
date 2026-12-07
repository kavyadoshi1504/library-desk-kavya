'use client';
import { BookOpen } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { Book } from '@/types/book';
export function BookCover({ book, className = '' }: { book: Book; className?: string }) {
  const t = useTranslations('books');
  const [failed, setFailed] = useState(false);
  if (!book.cover_path || failed) {
    return (
      <div aria-hidden className={`flex items-center justify-center rounded-md bg-background text-muted ${className}`}>
        <BookOpen className="size-8" />
      </div>
    );
  }
  return (
    <img
      src={`/api/v1/books/${book.id}/cover?v=${encodeURIComponent(book.cover_path)}`}
      alt={t('coverOf', { title: book.title })}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`rounded-md object-cover ${className}`}
    />
  );
}
export function BookCard({ book }: { book: Book }) {
  const t = useTranslations('books');
  return (
    <article className="flex h-full gap-3 rounded-md border border-border bg-surface p-3">
      <BookCover book={book} className="h-24 w-16 shrink-0" />
      <div className="min-w-0 space-y-1">
        <h2 className="text-lg font-semibold">
          <Link href={`/books/${book.id}`} className="underline underline-offset-4">
            {book.title}
          </Link>
        </h2>
        <p className="text-sm text-muted">{t('by', { authors: book.authors.join(', ') })}</p>
        <p className="text-sm text-muted">
          {book.category ? `${book.category} · ` : ''}
          {t('copies', { count: book.total_copies })}
        </p>
      </div>
    </article>
  );
}
