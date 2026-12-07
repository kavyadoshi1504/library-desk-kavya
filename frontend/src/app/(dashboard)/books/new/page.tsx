import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { BookForm } from '@/components/books/BookForm';
import { PermissionGate } from '@/components/common/PermissionGate';
export const generateMetadata = async () => ({ title: (await getTranslations('bookForm'))('new') });
export default function NewBookPage() {
  const t = useTranslations('bookForm');
  return (
    <>
      <h1 className="text-2xl font-bold">{t('new')}</h1>
      <PermissionGate permission="books.edit" fallback={<p>{t('noPermission')}</p>}>
        <BookForm />
      </PermissionGate>
    </>
  );
}
