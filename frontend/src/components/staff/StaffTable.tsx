'use client';

import { AlertCircle, UserX } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { inputCls } from '@/components/common/FormFieldWrapper';
import { Button } from '@/components/ui/Button';
import { changeUserRole, revokeUser } from '@/hooks/useUsers';
import { ApiError } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { STAFF_ROLES, type StaffRole, type StaffUser } from '@/types/user';

export function StaffTable({ items, meId }: { items: StaffUser[]; meId: number | undefined }) {
  const t = useTranslations('staff');
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  async function run(id: number, action: () => Promise<unknown>) {
    setBusyId(id);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('failed'));
    } finally {
      setBusyId(null);
    }
  }

  const onRole = (u: StaffUser, role: StaffRole) => {
    if (role !== u.role) void run(u.id, () => changeUserRole(u.id, role));
  };

  const onRevoke = (u: StaffUser) => {
    if (!window.confirm(t('confirmRevoke', { email: u.email }))) return;
    void run(u.id, () => revokeUser(u.id));
  };

  return (
    <>
      {error && (
        <p role="alert" className="flex items-start gap-1 text-danger">
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
      <div role="region" aria-label={t('listLabel')} tabIndex={0} className="overflow-x-auto rounded-md border border-border">
        <table className="w-full min-w-max text-left text-sm">
          <caption className="sr-only">{t('listLabel')}</caption>
          <thead className="bg-surface">
            <tr>
              <th scope="col" className="p-3">{t('email')}</th>
              <th scope="col" className="p-3">{t('role')}</th>
              <th scope="col" className="p-3">{t('created')}</th>
              <th scope="col" className="p-3">{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((u) => {
              const isMe = u.id === meId;
              const busy = busyId === u.id;
              return (
                <tr key={u.id} className="border-t border-border align-top">
                  <td className="p-3 font-medium">
                    {u.email} {isMe && <span className="font-normal text-muted">{t('you')}</span>}
                  </td>
                  <td className="p-3">
                    <select
                      aria-label={t('roleFor', { email: u.email })}
                      value={u.role}
                      disabled={isMe || busy}
                      onChange={(e) => onRole(u, e.target.value as StaffRole)}
                      className={inputCls}
                    >
                      {STAFF_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {t(r)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3">{formatDate(u.created_at)}</td>
                  <td className="p-3">
                    {isMe ? (
                      <span className="text-muted">{t('cannotSelf')}</span>
                    ) : (
                      <Button
                        variant="danger"
                        disabled={busy}
                        onClick={() => onRevoke(u)}
                        aria-label={t('revokeName', { email: u.email })}
                      >
                        <UserX aria-hidden className="size-4" />
                        {t('revoke')}
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}