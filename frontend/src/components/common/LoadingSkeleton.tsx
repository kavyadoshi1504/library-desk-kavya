import { useTranslations } from 'next-intl';
export function LoadingSkeleton({ rows = 4 }: { rows?: number }) {
  const t = useTranslations('common');
  return (
    <div role="status" aria-busy="true" className="space-y-3">
      <span className="sr-only">{t('loading')}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-16 rounded-md bg-surface motion-safe:animate-pulse" />
      ))}
    </div>
  );
}
