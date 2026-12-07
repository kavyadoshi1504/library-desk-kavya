'use client';

import { useTranslations } from 'next-intl';
import { formatDateTime } from '@/lib/format';
import type { AuditEvent } from '@/types/audit';

export function AuditTable({ events }: { events: AuditEvent[] }) {
  const t = useTranslations('audit');
  return (
    <div role="region" aria-label={t('listLabel')} tabIndex={0} className="overflow-x-auto rounded-md border border-border">
      <table className="w-full min-w-max text-left text-sm">
        <caption className="sr-only">{t('listLabel')}</caption>
        <thead className="bg-surface">
          <tr>
            <th scope="col" className="p-3">{t('when')}</th>
            <th scope="col" className="p-3">{t('action')}</th>
            <th scope="col" className="p-3">{t('book')}</th>
            <th scope="col" className="p-3">{t('member')}</th>
            <th scope="col" className="p-3">{t('by')}</th>
            <th scope="col" className="p-3">{t('loan')}</th>
          </tr>
        </thead>
        <tbody>
          {events.map((e) => (
            <tr key={e.id} className="border-t border-border align-top">
              <td className="p-3 whitespace-nowrap">
                <time dateTime={e.created_at}>{formatDateTime(e.created_at)}</time>
              </td>
              <td className="p-3 font-medium">{t(e.action)}</td>
              <td className="p-3">{e.book.title}</td>
              <td className="p-3">{e.member.name}</td>
              <td className="p-3">
                {e.actor ? (
                  <>
                    {e.actor.email} <span className="text-muted">({e.actor.role})</span>
                  </>
                ) : (
                  <span className="text-muted">{t('unknown')}</span>
                )}
              </td>
              <td className="p-3">#{e.loan_id}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}