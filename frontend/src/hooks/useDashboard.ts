import useSWR from 'swr';
import { api, type ApiError } from '@/lib/api';
import type { Dashboard } from '@/types/dashboard';

// Numbers go stale on a desk that is in use all day, so re-check every minute.
export const useDashboard = (initial?: Dashboard) =>
  useSWR<Dashboard, ApiError>('/dashboard', api.get<Dashboard>, {
    fallbackData: initial,
    refreshInterval: 60_000,
  });