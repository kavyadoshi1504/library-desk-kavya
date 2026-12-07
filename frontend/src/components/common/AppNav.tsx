'use client';
import { LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useSWRConfig } from 'swr';
import { Button } from '@/components/ui/Button';
import { navigation } from '@/config/navigation';
import { logout, useMe } from '@/hooks/useMe';
import { hasPermission } from '@/lib/permissions';
export function AppNav() {
  const t = useTranslations();
  const pathname = usePathname();
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const { data: me } = useMe();
  async function signOut() {
    await logout();
    await mutate(() => true, undefined, { revalidate: false }); // forget everything the last user saw
    router.replace('/login');
    router.refresh();
  }
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 p-4">
        <p className="text-lg font-semibold">{t('app.name')}</p>
        <Button variant="secondary" onClick={signOut}>
          <LogOut aria-hidden className="size-4" />
          {t('app.signOut')}
        </Button>
      </div>
      <nav aria-label={t('app.menu')} className="mx-auto max-w-5xl px-4 pb-3">
        <ul className="flex flex-wrap gap-2">
          {navigation
            .filter((item) => hasPermission(me, item.permission))
            .map(({ href, label, icon: Icon }) => {
              const active = pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-md px-3 font-medium underline-offset-4 ${
                      active ? 'bg-primary text-primary-foreground underline' : 'hover:underline'
                    }`}
                  >
                    <Icon aria-hidden className="size-4" />
                    {t(label)}
                  </Link>
                </li>
              );
            })}
        </ul>
      </nav>
    </header>
  );
}
