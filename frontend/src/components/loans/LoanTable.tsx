'use client';
import { AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { formatDate, formatMoney } from '@/lib/format';
import type { LoanRow } from '@/types/loan';
import { ReturnButton } from './ReturnButton';
function StatusBadge({ loan }: { loan: LoanRow }) {
  const t = useTranslations('loans');
  const overdue = loan.status === 'borrowed' && new Date(loan.due_at) < new Date();
  const [Icon, label, tone] = overdue
    ? [AlertTriangle, 'overdue', 'text-danger']
    : loan.status === 'borrowed'
      ? [Clock, 'borrowed', 'text-warning']
      : loan.status === 'returned'
        ? [CheckCircle2, 'returned', 'text-success']
        : [XCircle, 'lost', 'text-danger'];
  return (
    <span className={`inline-flex items-center gap-1 font-medium ${tone}`}>
      <Icon aria-hidden className="size-4" />
      {t(label)}
    </span>
  );
}
export function LoanTable({ loans, canManage }: { loans: LoanRow[]; canManage: boolean }) {
  const t = useTranslations('loans');
  return (
    <div role="region" aria-label={t('listLabel')} tabIndex={0} className="overflow-x-auto rounded-md border border-border">
      <table className="w-full min-w-max text-left text-sm">
        <caption className="sr-only">{t('listLabel')}</caption>
        <thead className="bg-surface">
          <tr>
            <th scope="col" className="p-3">{t('book')}</th>
            {canManage && <th scope="col" className="p-3">{t('member')}</th>}
            <th scope="col" className="p-3">{t('due')}</th>
            <th scope="col" className="p-3">{t('status')}</th>
            <th scope="col" className="p-3">{t('fine')}</th>
            {canManage && <th scope="col" className="p-3">{t('actions')}</th>}
          </tr>
        </thead>
        <tbody>
          {loans.map((loan) => (
            <tr key={loan.id} className="border-t border-border align-top">
              <td className="p-3">
                <Link href={`/books/${loan.book.id}`} className="font-medium underline underline-offset-4">
                  {loan.book.title}
                </Link>
              </td>
              {canManage && <td className="p-3">{loan.member.name}</td>}
              <td className="p-3">{formatDate(loan.due_at)}</td>
              <td className="p-3">
                <StatusBadge loan={loan} />
              </td>
              <td className="p-3">{formatMoney(loan.fine_amount, loan.fine_currency)}</td>
              {canManage && (
                <td className="p-3">
                  {loan.status === 'borrowed' && (
                    <div className="flex gap-2">
                      <ReturnButton loanId={loan.id} bookTitle={loan.book.title} />
                      <ReturnButton loanId={loan.id} bookTitle={loan.book.title} kind="lose" />
                    </div>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
