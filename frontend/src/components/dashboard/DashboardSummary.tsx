'use client';

import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatMoney, formatNumber } from '@/lib/format';
import type { Dashboard } from '@/types/dashboard';
import { StatTile } from './StatTile';

export function DashboardSummary({ data }: { data: Dashboard }) {
  const t = useTranslations('dashboard');
  return (
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <StatTile label={t('loansOut')} hint={t('loansOutHint')}>
        {formatNumber(data.loans_out)}
      </StatTile>
      <StatTile
        label={t('overdue')}
        note={
          data.overdue > 0
            ? { icon: AlertTriangle, text: t('overdueSome'), tone: 'danger' }
            : { icon: CheckCircle2, text: t('overdueNone'), tone: 'success' }
        }
      >
        {formatNumber(data.overdue)}
      </StatTile>
      <StatTile label={t('fines')} hint={t('finesHint')}>
        {data.fines_charged.length === 0
          ? '—'
          : data.fines_charged.map((f) => (
              <span key={f.currency} className="block">
                {formatMoney(f.amount, f.currency)}
              </span>
            ))}
      </StatTile>
      <StatTile label={t('books')} hint={t('booksHint')}>
        {formatNumber(data.books)}
      </StatTile>
      <StatTile label={t('members')}>{formatNumber(data.members)}</StatTile>
    </dl>
  );
}