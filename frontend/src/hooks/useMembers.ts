import useSWR, { mutate } from 'swr';
import { api, pageQuery, type ApiError } from '@/lib/api';
import type { Paged, Paging } from '@/types/api';
import type { Member, MemberInput } from '@/types/member';
export const useMembers = (paging: Paging, initial?: Paged<Member>) =>
  useSWR<Paged<Member>, ApiError>(`/members?${pageQuery(paging)}`, api.get<Paged<Member>>, {
    fallbackData: initial,
  });
const refreshMembers = () => mutate((key) => typeof key === 'string' && key.startsWith('/members'));
export async function createMember(body: MemberInput) {
  const member = await api.post<Member>('/members', body);
  await refreshMembers();
  return member;
}
export async function deleteMember(id: number) {
  await api.delete(`/members/${id}`);
  await refreshMembers();
}
