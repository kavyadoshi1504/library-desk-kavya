import type { Me } from '@/types/api';
export const hasPermission = (me: Me | undefined, key?: string) =>
  !key || !!me?.permission.includes(key);
export const landingFor = (me: Me) =>
  hasPermission(me, 'books.edit') || hasPermission(me, 'loans.manage') ? '/books' : '/loans';
