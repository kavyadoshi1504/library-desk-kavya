'use client';

import { useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';
import { FormFieldWrapper, inputCls } from '@/components/common/FormFieldWrapper';
import { Button } from '@/components/ui/Button';
import { AUDIT_ACTIONS, type AuditAction, type AuditFilters } from '@/types/audit';

export function AuditFilterForm({ value, onApply }: { value: AuditFilters; onApply: (next: AuditFilters) => void }) {
  const t = useTranslations('audit');
  const [action, setAction] = useState(value.action ?? '');
  const [from, setFrom] = useState(value.from ?? '');
  const [to, setTo] = useState(value.to ?? '');
  const [rangeError, setRangeError] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (from && to && from > to) {
      setRangeError(true);
      return;
    }
    setRangeError(false);
    onApply({ action: (action || undefined) as AuditAction | undefined, from: from || undefined, to: to || undefined });
  }

  function clear() {
    setAction('');
    setFrom('');
    setTo('');
    setRangeError(false);
    onApply({});
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-md border border-border p-4">
      <h2 className="text-lg font-semibold">{t('filters')}</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormFieldWrapper id="audit-action" label={t('action')}>
          {(a11y) => (
            <select {...a11y} value={action} onChange={(e) => setAction(e.target.value)} className={inputCls}>
              <option value="">{t('allActions')}</option>
              {AUDIT_ACTIONS.map((a) => (
                <option key={a} value={a}>
                  {t(a)}
                </option>
              ))}
            </select>
          )}
        </FormFieldWrapper>
        <FormFieldWrapper id="audit-from" label={t('from')}>
          {(a11y) => (
            <input {...a11y} type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
          )}
        </FormFieldWrapper>
        <FormFieldWrapper id="audit-to" label={t('to')} error={rangeError ? 'dateRangeInvalid' : undefined}>
          {(a11y) => (
            <input {...a11y} type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} />
          )}
        </FormFieldWrapper>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit">{t('apply')}</Button>
        <Button type="button" variant="secondary" onClick={clear}>
          {t('clear')}
        </Button>
      </div>
    </form>
  );
}