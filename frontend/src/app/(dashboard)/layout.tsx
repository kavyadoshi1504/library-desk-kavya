import { getTranslations } from 'next-intl/server';
import { AppNav } from '@/components/common/AppNav';
import { AuthGuard } from '@/components/common/AuthGuard';
import { serverFetch } from '@/lib/server-fetch';
import type { Me } from '@/types/api';
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const me = await serverFetch<Me>('/auth/me'); // not signed in -> serverFetch redirects to /login
  const t = await getTranslations('app');
  return (
    <AuthGuard me={me}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10 focus:rounded-md focus:bg-background focus:p-3"
      >
        {t('skip')}
      </a>
      <AppNav />
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl space-y-4 p-4">
        {children}
      </main>
    </AuthGuard>
  );
}
