import useSWR, { mutate } from 'swr';
import { api, type ApiError } from '@/lib/api';
import type { Setting } from '@/types/setting';
export const useSettings = (initial?: Setting[]) =>
  useSWR<Setting[], ApiError>('/settings', api.get<Setting[]>, { fallbackData: initial });
export async function updateSetting(key: string, value: string) {
  await api.put(`/settings/${encodeURIComponent(key)}`, { value });
  await mutate('/settings');
}
