import { useTranslations } from 'next-intl';
import { AlertCircle } from 'lucide-react';
import type { ReactNode } from 'react';
export const inputCls =
  'min-h-11 w-full rounded-md border border-input bg-background px-3 text-base text-foreground placeholder:text-muted';
interface Props {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: (a11y: {
    id: string;
    'aria-invalid': boolean;
    'aria-describedby': string | undefined;
  }) => ReactNode;
}
export function FormFieldWrapper({ id, label, error: rawError, hint, children }: Props) {
  const tv = useTranslations('validation');
  const error = rawError && tv.has(rawError) ? tv(rawError) : rawError;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': describedBy })}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="flex items-start gap-1 text-sm text-danger">
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
