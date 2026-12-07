export const AUDIT_ACTIONS = ['lent', 'returned', 'lost'] as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export interface AuditFilters {
  action?: AuditAction;
  from?: string; // YYYY-MM-DD, India time
  to?: string; // YYYY-MM-DD, India time
}

export interface AuditEvent {
  id: number;
  loan_id: number;
  action: AuditAction;
  from_status: string | null;
  to_status: string;
  created_at: string;
  actor: { id: number; email: string; role: string } | null;
  book: { id: number; title: string };
  member: { id: number; name: string };
}