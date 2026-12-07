'use client';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';
import { ErrorRetry } from '@/components/common/ErrorRetry';
import { FormFieldWrapper, inputCls } from '@/components/common/FormFieldWrapper';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Button } from '@/components/ui/Button';
import { updateSetting, useSettings } from '@/hooks/useSettings';
import { ApiError } from '@/lib/api';
import type { Setting } from '@/types/setting';
function SettingRow({ setting }: { setting: Setting }) {
  const t = useTranslations('settings');
  const [value, setValue] = useState(setting.value);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      await updateSetting(setting.key, value);
      setResult({ ok: true, text: t('saved') });
    } catch (err) {
      setResult({ ok: false, text: err instanceof ApiError ? err.message : t('failed') });
    } finally {
      setBusy(false);
    }
  }
  return (
    <li>
      <form onSubmit={onSubmit} className="space-y-2 rounded-md border border-border p-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <FormFieldWrapper id={`setting-${setting.key}`} label={setting.key.replace(/_/g, ' ')}>
              {(a11y) => (
                <input {...a11y} value={value} onChange={(e) => setValue(e.target.value)} className={inputCls} />
              )}
            </FormFieldWrapper>
          </div>
          <Button type="submit" disabled={busy || value === setting.value}>
            {busy ? t('saving') : t('save')}
          </Button>
        </div>
        {result && (
          <p
            role={result.ok ? 'status' : 'alert'}
            className={`flex items-start gap-1 text-sm ${result.ok ? 'text-success' : 'text-danger'}`}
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
    </li>
  );
}
export function SettingsPageClient({ initial }: { initial: Setting[] }) {
  const t = useTranslations('settings');
  const { data, error, mutate } = useSettings(initial);
  return (
    <>
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      {!data ? (
        error ? (
          <ErrorRetry message={error.message} onRetry={() => mutate()} />
        ) : (
          <LoadingSkeleton />
        )
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {data.map((s) => (
            <SettingRow key={s.key} setting={s} />
          ))}
        </ul>
      )}
    </>
  );
}
