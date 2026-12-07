import useSWR from 'swr';
import { api, type ApiError } from '@/lib/api';
import { auditQuery } from '@/lib/audit';
import type { Paged, Paging } from '@/types/api';
import type { AuditEvent, AuditFilters } from '@/types/audit';

export const useAudit = (paging: Paging, filters: AuditFilters, initial?: Paged<AuditEvent>) =>
  useSWR<Paged<AuditEvent>, ApiError>(`/audit?${auditQuery(paging, filters)}`, api.get<Paged<AuditEvent>>, {
    fallbackData: initial,
  });