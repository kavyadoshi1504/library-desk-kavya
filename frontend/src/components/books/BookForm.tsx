'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { FormFieldWrapper, inputCls } from '@/components/common/FormFieldWrapper';
import { Button } from '@/components/ui/Button';
import { updateBook } from '@/hooks/useBook';
import { createBook, lookupIsbn } from '@/hooks/useBooks';
import { ApiError } from '@/lib/api';
import { applyServerError, bookSchema, cleanIsbn, isValidIsbn, type BookFormValues } from '@/lib/schemas';
import type { Book } from '@/types/book';
const FIELDS = ['isbn', 'title', 'authors', 'category', 'total_copies'];
export function BookForm({ book, onSaved }: { book?: Book; onSaved?: () => void }) {
  const t = useTranslations('bookForm');
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [lookup, setLookup] = useState<{ ok: boolean; text: string } | null>(null);
  const [looking, setLooking] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookFormValues>({
    resolver: zodResolver(bookSchema),
    defaultValues: {
      isbn: book?.isbn ?? '',
      title: book?.title ?? '',
      authors: (book?.authors ?? ['']).map((name) => ({ name })),
      category: book?.category ?? '',
      total_copies: String(book?.total_copies ?? 1),
    },
  });
  const { fields, append, remove, replace } = useFieldArray({ control, name: 'authors' });
  async function onLookup() {
    const isbn = getValues('isbn');
    if (!isValidIsbn(isbn)) {
      setError('isbn', { message: 'Enter a valid ISBN-10 or ISBN-13' });
      return;
    }
    setLooking(true);
    setLookup(null);
    try {
      const info = await lookupIsbn(cleanIsbn(isbn));
      setValue('title', info.title, { shouldValidate: true });
      replace(info.authors.length ? info.authors.map((name) => ({ name })) : [{ name: '' }]);
      setLookup({ ok: true, text: t('found') });
    } catch (err) {
      setLookup({ ok: false, text: err instanceof ApiError ? err.message : t('lookupFailed') });
    } finally {
      setLooking(false);
    }
  }
  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const body = {
      isbn: cleanIsbn(values.isbn) || undefined,
      title: values.title,
      authors: values.authors.map((a) => a.name),
      category: values.category || undefined,
      total_copies: Number(values.total_copies),
    };
    try {
      if (book) {
        await updateBook(book.id, body);
        onSaved?.();
      } else {
        const created = await createBook(body);
        router.push(`/books/${created.id}`);
      }
    } catch (err) {
      setFormError(applyServerError(err, setError, FIELDS));
    }
  });
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormFieldWrapper id="isbn" label={t('isbn')} hint={t('isbnHint')} error={errors.isbn?.message}>
        {(a11y) => (
          <div className="flex gap-2">
            <input {...a11y} {...register('isbn')} autoComplete="off" className={inputCls} />
            <Button variant="secondary" onClick={onLookup} disabled={looking} className="shrink-0">
              {looking ? t('lookingUp') : t('lookup')}
            </Button>
          </div>
        )}
      </FormFieldWrapper>
      {lookup && (
        <p
          role={lookup.ok ? 'status' : 'alert'}
          className={`flex items-start gap-1 text-sm ${lookup.ok ? 'text-success' : 'text-danger'}`}
        >
          {lookup.ok ? (
            <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          )}
          {lookup.text}
        </p>
      )}
      <FormFieldWrapper id="title" label={t('title')} error={errors.title?.message}>
        {(a11y) => <input {...a11y} {...register('title')} className={inputCls} />}
      </FormFieldWrapper>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">{t('authors')}</legend>
        {fields.map((field, i) => (
          <FormFieldWrapper
            key={field.id}
            id={`author-${i}`}
            label={t('authorN', { n: i + 1 })}
            error={errors.authors?.[i]?.name?.message}
          >
            {(a11y) => (
              <div className="flex gap-2">
                <input {...a11y} {...register(`authors.${i}.name` as const)} className={inputCls} />
                {fields.length > 1 && (
                  <Button variant="secondary" onClick={() => remove(i)} aria-label={t('removeAuthor', { n: i + 1 })}>
                    <Trash2 aria-hidden className="size-4" />
                  </Button>
                )}
              </div>
            )}
          </FormFieldWrapper>
        ))}
        {(errors.authors?.message ?? errors.authors?.root?.message) && (
          <p role="alert" className="flex items-start gap-1 text-sm text-danger">
            <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
            {errors.authors?.message ?? errors.authors?.root?.message}
          </p>
        )}
        <Button variant="secondary" onClick={() => append({ name: '' })}>
          <Plus aria-hidden className="size-4" />
          {t('addAuthor')}
        </Button>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormFieldWrapper id="category" label={t('category')} error={errors.category?.message}>
          {(a11y) => <input {...a11y} {...register('category')} className={inputCls} />}
        </FormFieldWrapper>
        <FormFieldWrapper id="total_copies" label={t('copies')} error={errors.total_copies?.message}>
          {(a11y) => <input {...a11y} {...register('total_copies')} inputMode="numeric" className={inputCls} />}
        </FormFieldWrapper>
      </div>
      {formError && (
        <p role="alert" className="flex items-start gap-1 text-danger">
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {formError}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? t('saving') : book ? t('submitSave') : t('submitNew')}
      </Button>
    </form>
  );
}
