'use client';
import type { ReactNode } from 'react';
import { useMe } from '@/hooks/useMe';
import { hasPermission } from '@/lib/permissions';
export function PermissionGate({
  permission,
  fallback = null,
  children,
}: {
  permission: string;
  fallback?: ReactNode;
  children: ReactNode;
}) {
  const { data: me } = useMe();
  return <>{me && hasPermission(me, permission) ? children : fallback}</>;
}
