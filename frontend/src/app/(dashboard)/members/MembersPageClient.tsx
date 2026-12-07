'use client';
import { AlertCircle, Download, Trash2 } from 'lucide-react';   // added Download
import { Button, buttonCls } from '@/components/ui/Button';     // added buttonCls
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorRetry } from '@/components/common/ErrorRetry';
import { FormFieldWrapper, inputCls } from '@/components/common/FormFieldWrapper';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Pagination } from '@/components/common/Pagination';
import { createMember, deleteMember, useMembers } from '@/hooks/useMembers';
import { pageQuery } from '@/lib/api';
import { applyServerError, memberSchema, type MemberFormValues } from '@/lib/schemas';
import type { Paged, Paging } from '@/types/api';
import type { Member } from '@/types/member';
const FIELDS = ['name', 'email', 'phone'];
function AddMemberForm() {
  const t = useTranslations('members');
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<MemberFormValues>({ resolver: zodResolver(memberSchema), defaultValues: { name: '', email: '', phone: '' } });
  const onSubmit = handleSubmit(async (v) => {
    setFormError(null);
    try {
      await createMember({ name: v.name, email: v.email, phone: v.phone || undefined });
      reset();
    } catch (err) {
      setFormError(applyServerError(err, setError, FIELDS));
    }
  });
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-md border border-border p-4">
      <h2 className="text-lg font-semibold">{t('add')}</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormFieldWrapper id="member-name" label={t('name')} error={errors.name?.message}>
          {(a11y) => <input {...a11y} {...register('name')} autoComplete="off" className={inputCls} />}
        </FormFieldWrapper>
        <FormFieldWrapper id="member-email" label={t('email')} error={errors.email?.message}>
          {(a11y) => <input {...a11y} {...register('email')} type="email" autoComplete="off" className={inputCls} />}
        </FormFieldWrapper>
        <FormFieldWrapper id="member-phone" label={t('phone')} error={errors.phone?.message}>
          {(a11y) => <input {...a11y} {...register('phone')} type="tel" autoComplete="off" className={inputCls} />}
        </FormFieldWrapper>
      </div>
      {formError && (
        <p role="alert" className="flex items-start gap-1 text-danger">
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {formError}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? t('saving') : t('submit')}
      </Button>
    </form>
  );
}
export function MembersPageClient({ paging, initial }: { paging: Paging; initial: Paged<Member> }) {
  const t = useTranslations('members');
  const router = useRouter();
  const { data, error, mutate } = useMembers(paging, initial);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  async function onDelete(m: Member) {
    if (!window.confirm(t('confirmDelete', { name: m.name }))) return;
    setDeleteError(null);
    try {
      await deleteMember(m.id);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : t('failed'));
    }
  }
  return (
    <>
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      <AddMemberForm />
      {deleteError && (
        <p role="alert" className="flex items-start gap-1 text-danger">
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {deleteError}
        </p>
      )}
      {!data ? (
        error ? (
          <ErrorRetry message={error.message} onRetry={() => mutate()} />
        ) : (
          <LoadingSkeleton />
        )
      ) : data.total === 0 ? (
        <EmptyState message={t('empty')} />
      ) : (
        <>
          <div role="region" aria-label={t('listLabel')} tabIndex={0} className="overflow-x-auto rounded-md border border-border">
            <table className="w-full min-w-max text-left text-sm">
              <caption className="sr-only">{t('listLabel')}</caption>
              <thead className="bg-surface">
                <tr>
                  <th scope="col" className="p-3">{t('name')}</th>
                  <th scope="col" className="p-3">{t('email')}</th>
                  <th scope="col" className="p-3">{t('phone')}</th>
                  <th scope="col" className="p-3">{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((m) => (
                  <tr key={m.id} className="border-t border-border align-top">
                    <td className="p-3 font-medium">{m.name}</td>
                    <td className="p-3">{m.email}</td>
                    <td className="p-3">{m.phone ?? '—'}</td>
                    <td className="flex flex-wrap gap-2 p-3">
                        <a
                          href={`/api/v1/export/loans.xlsx?member_id=${m.id}`}
                          className={buttonCls('secondary')}
                          aria-label={t('exportName', { name: m.name })}
                        >
                          <Download aria-hidden className="size-4" />
                          {t('exportLoans')}
                        </a>
                        <Button variant="danger" onClick={() => onDelete(m)} aria-label={t('deleteName', { name: m.name })}>
                        <Trash2 aria-hidden className="size-4" />
                        {t('delete')}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={data.page}
            pageSize={data.page_size}
            total={data.total}
            onChange={(next) => router.push(`/members?${pageQuery(next)}`)}
          />
        </>
      )}
    </>
  );
}
