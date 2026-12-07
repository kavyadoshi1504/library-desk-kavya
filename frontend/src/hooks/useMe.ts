import useSWR, { mutate } from 'swr';
import { api, type ApiError } from '@/lib/api';
import type { Me } from '@/types/api';
export const useMe = () => useSWR<Me, ApiError>('/auth/me', api.get<Me>);
export async function login(body: { email: string; password: string }) {
  await api.post('/auth/login', body);
  const me = await api.get<Me>('/auth/me');
  await mutate('/auth/me', me, { revalidate: false });
  return me;
}
export const logout = () => api.post('/auth/logout');
