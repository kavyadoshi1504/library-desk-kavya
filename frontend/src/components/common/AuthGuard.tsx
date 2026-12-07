'use client';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { SWRConfig } from 'swr';
import { useMe } from '@/hooks/useMe';
import { ApiError } from '@/lib/api';
import type { Me } from '@/types/api';
import { LoadingSkeleton } from './LoadingSkeleton';
function Guard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data, error } = useMe();
  const expired = error instanceof ApiError && error.status === 401;
  useEffect(() => {
    if (expired) router.replace('/login');
  }, [expired, router]);
  return data && !expired ? <>{children}</> : <LoadingSkeleton rows={2} />;
}
export function AuthGuard({ me, children }: { me: Me; children: ReactNode }) {
  return (
    <SWRConfig value={{ fallback: { '/auth/me': me } }}>
      <Guard>{children}</Guard>
    </SWRConfig>
  );
}
