import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { buttonCls } from '@/components/ui/Button';
export default function NotFound() {
  const t = useTranslations('common');
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">{t('notFoundTitle')}</h1>
      <p>{t('notFoundBody')}</p>
      <Link href="/books" className={buttonCls('secondary')}>
        {t('backToBooks')}
      </Link>
    </div>
  );
}
