import { getTranslations } from 'next-intl/server';
import { serverFetch } from '@/lib/server-fetch';
import type { Setting } from '@/types/setting';
import { SettingsPageClient } from './SettingsPageClient';
export const generateMetadata = async () => ({ title: (await getTranslations('settings'))('title') });
export default async function SettingsPage() {
  const initial = await serverFetch<Setting[]>('/settings');
  return <SettingsPageClient initial={initial} />;
}
