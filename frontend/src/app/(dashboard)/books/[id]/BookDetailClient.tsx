'use client';
import { AlertCircle, CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState, type ChangeEvent } from 'react';
import { BookCover } from '@/components/books/BookCard';
import { BookForm } from '@/components/books/BookForm';
import { ErrorRetry } from '@/components/common/ErrorRetry';
import { FormFieldWrapper, inputCls } from '@/components/common/FormFieldWrapper';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PermissionGate } from '@/components/common/PermissionGate';
import { LendForm } from '@/components/loans/LendForm';
import { Button } from '@/components/ui/Button';
import { deleteBook, uploadCover, useBook } from '@/hooks/useBook';
import { ApiError } from '@/lib/api';
import type { Book } from '@/types/book';
export function BookDetailClient({ id, initial }: { id: number; initial: Book }) {
  const t = useTranslations('detail');
  const router = useRouter();
  const { data: book, error, mutate } = useBook(id, initial);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  if (!book) return error ? <ErrorRetry message={error.message} onRetry={() => mutate()} /> : <LoadingSkeleton />;
  const fail = (err: unknown) => setNote({ ok: false, text: err instanceof ApiError ? err.message : t('failed') });
  async function onDelete() {
    if (!window.confirm(t('confirmDelete'))) return;
    setBusy(true);
    setNote(null);
    try {
      await deleteBook(id);
      router.replace('/books');
      router.refresh();
    } catch (err) {
      fail(err);
      setBusy(false);
    }
  }
  async function onCover(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true);
    setNote(null);
    try {
      await uploadCover(id, file);
      setNote({ ok: true, text: t('coverUpdated') });
    } catch (err) {
      fail(err);
    } finally {
      input.value = '';
      setBusy(false);
    }
  }
  return (
    <>
      <div className="gap-6 space-y-4 md:flex md:space-y-0">
        <BookCover book={book} className="h-40 w-28 shrink-0 md:h-60 md:w-40" />
        <div className="space-y-3">
          <h1 className="text-2xl font-bold">{book.title}</h1>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-muted">{t('authors')}</dt>
            <dd>{book.authors.join(', ')}</dd>
            <dt className="text-muted">{t('isbn')}</dt>
            <dd>{book.isbn ?? '—'}</dd>
            <dt className="text-muted">{t('category')}</dt>
            <dd>{book.category ?? '—'}</dd>
            <dt className="text-muted">{t('copies')}</dt>
            <dd>{book.total_copies}</dd>
          </dl>
        </div>
      </div>
      {note && (
        <p
          role={note.ok ? 'status' : 'alert'}
          className={`flex items-start gap-1 ${note.ok ? 'text-success' : 'text-danger'}`}
        >
          {note.ok ? (
            <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          )}
          {note.text}
        </p>
      )}
      <PermissionGate permission="loans.manage">
        <section className="rounded-md border border-border p-4">
          <LendForm bookId={book.id} />
        </section>
      </PermissionGate>
      <PermissionGate permission="books.edit">
        <section className="space-y-4 rounded-md border border-border p-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setEditing((v) => !v)} aria-expanded={editing}>
              <Pencil aria-hidden className="size-4" />
              {editing ? t('closeEdit') : t('edit')}
            </Button>
            <Button variant="danger" onClick={onDelete} disabled={busy}>
              <Trash2 aria-hidden className="size-4" />
              {t('delete')}
            </Button>
          </div>
          <FormFieldWrapper id="cover" label={t('cover')} hint={t('coverHint')}>
            {(a11y) => (
              <input
                {...a11y}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onCover}
                disabled={busy}
                className={inputCls}
              />
            )}
          </FormFieldWrapper>
          {editing && (
            <BookForm
              book={book}
              onSaved={() => {
                setEditing(false);
                setNote({ ok: true, text: t('saved') });
              }}
            />
          )}
        </section>
      </PermissionGate>
    </>
  );
}
