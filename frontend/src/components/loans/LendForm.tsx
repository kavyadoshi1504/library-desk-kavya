'use client';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';
import { ErrorRetry } from '@/components/common/ErrorRetry';
import { FormFieldWrapper, inputCls } from '@/components/common/FormFieldWrapper';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Button } from '@/components/ui/Button';
import { lend } from '@/hooks/useLoans';
import { useMembers } from '@/hooks/useMembers';
import { ApiError } from '@/lib/api';
import { formatDate } from '@/lib/format';
const ALL = { page: 1, pageSize: 100 };
export function LendForm({ bookId }: { bookId: number }) {
  const t = useTranslations('lend');
  const { data, error, mutate } = useMembers(ALL);
  const [memberId, setMemberId] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      const loan = await lend({ book_id: bookId, member_id: Number(memberId) });
      setResult({ ok: true, text: t('done', { date: formatDate(loan.due_at) }) });
      setMemberId('');
    } catch (err) {
      setResult({ ok: false, text: err instanceof ApiError ? err.message : t('failed') });
    } finally {
      setBusy(false);
    }
  }
  if (!data) return error ? <ErrorRetry message={error.message} onRetry={() => mutate()} /> : <LoadingSkeleton rows={1} />;
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <h2 className="text-lg font-semibold">{t('title')}</h2>
      <FormFieldWrapper id="lend-member" label={t('member')}>
        {(a11y) => (
          <select {...a11y} value={memberId} onChange={(e) => setMemberId(e.target.value)} className={inputCls}>
            <option value="">{t('choose')}</option>
            {data.items.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        )}
      </FormFieldWrapper>
      <Button type="submit" disabled={busy || !memberId}>
        {busy ? t('lending') : t('submit')}
      </Button>
      {result && (
        <p
          role={result.ok ? 'status' : 'alert'}
          className={`flex items-start gap-1 ${result.ok ? 'text-success' : 'text-danger'}`}
        >
          {result.ok ? (
            <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          )}
          {result.text}
        </p>
      )}
    </form>
  );
}
