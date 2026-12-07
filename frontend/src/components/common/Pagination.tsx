'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { PAGE_SIZES } from '@/lib/api';
import type { Paging } from '@/types/api';
interface Props extends Paging {
  total: number;
  onChange: (next: Paging) => void;
}
export function Pagination({ page, pageSize, total, onChange }: Props) {
  const t = useTranslations('common');
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <nav aria-label={t('pagination')} className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          disabled={page <= 1}
          onClick={() => onChange({ page: Math.min(page - 1, pages), pageSize })}
        >
          <ChevronLeft aria-hidden className="size-4" />
          {t('previous')}
        </Button>
        <span aria-live="polite" className="text-sm">
          {t('pageOf', { page, pages })}
        </span>
        <Button variant="secondary" disabled={page >= pages} onClick={() => onChange({ page: page + 1, pageSize })}>
          {t('next')}
          <ChevronRight aria-hidden className="size-4" />
        </Button>
      </div>
      <label className="flex items-center gap-2 whitespace-nowrap text-sm">
        {t('perPage')}
        <select
          value={pageSize}
          onChange={(e) => onChange({ page: 1, pageSize: Number(e.target.value) })}
          className="min-h-11 rounded-md border border-input bg-background px-3 text-base"
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
    </nav>
  );
}
