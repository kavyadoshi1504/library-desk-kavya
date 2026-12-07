'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { loseLoan, returnLoan } from '@/hooks/useLoans';
import { ApiError } from '@/lib/api';
export function ReturnButton({
  loanId,
  bookTitle,
  kind = 'return',
}: {
  loanId: number;
  bookTitle: string;
  kind?: 'return' | 'lose';
}) {
  const t = useTranslations('loans');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function run() {
    if (kind === 'lose' && !window.confirm(t('confirmLose'))) return;
    setBusy(true);
    setError(null);
    try {
      await (kind === 'lose' ? loseLoan : returnLoan)(loanId);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('failed'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-1">
      <Button
        variant={kind === 'lose' ? 'danger' : 'secondary'}
        onClick={run}
        disabled={busy}
        aria-label={`${t(kind)}: ${bookTitle}`}
      >
        {busy ? t('working') : t(kind)}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
