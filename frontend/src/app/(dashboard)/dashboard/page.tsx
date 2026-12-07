import { getTranslations } from 'next-intl/server';
import { serverFetch } from '@/lib/server-fetch';
import type { Dashboard } from '@/types/dashboard';
import { DashboardPageClient } from './DashboardPageClient';

export const generateMetadata = async () => ({ title: (await getTranslations('dashboard'))('title') });

export default async function DashboardPage() {
  // 403 (no dashboard.view) -> serverFetch redirects to /books
  const initial = await serverFetch<Dashboard>('/dashboard');
  return <DashboardPageClient initial={initial} />;
}