import useSWR, { mutate } from 'swr';
import { api, pageQuery, type ApiError } from '@/lib/api';
import type { Paged, Paging } from '@/types/api';
import type { StaffInput, StaffRole, StaffUser } from '@/types/user';

export const useUsers = (paging: Paging, initial?: Paged<StaffUser>) =>
  useSWR<Paged<StaffUser>, ApiError>(`/users?${pageQuery(paging)}`, api.get<Paged<StaffUser>>, {
    fallbackData: initial,
  });

const refreshUsers = () => mutate((key) => typeof key === 'string' && key.startsWith('/users'));

export async function createUser(body: StaffInput) {
  const user = await api.post<StaffUser>('/users', body);
  await refreshUsers();
  return user;
}

export async function changeUserRole(id: number, role: StaffRole) {
  const user = await api.patch<StaffUser>(`/users/${id}`, { role });
  await refreshUsers();
  return user;
}

export async function revokeUser(id: number) {
  await api.delete(`/users/${id}`);
  await refreshUsers();
}