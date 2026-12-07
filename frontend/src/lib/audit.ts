import { pageQuery } from '@/lib/api';
import type { Paging } from '@/types/api';
import { AUDIT_ACTIONS, type AuditFilters } from '@/types/audit';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const validDay = (v?: string) => (v && DAY.test(v) && !Number.isNaN(Date.parse(v)) ? v : undefined);

// Keeps only values the API would accept, so a hand-edited URL cannot cause a 400.
export function parseAuditFilters(sp: { action?: string; from?: string; to?: string }): AuditFilters {
  return {
    action: AUDIT_ACTIONS.find((a) => a === sp.action),
    from: validDay(sp.from),
    to: validDay(sp.to),
  };
}

// Query string for the API. It takes timestamps; the library works in India time.
// "+" must be encoded or the server reads it as a space.
export function auditQuery(paging: Paging, f: AuditFilters) {
  const parts = [pageQuery(paging)];
  if (f.action) parts.push(`action=${f.action}`);
  if (f.from) parts.push(`from=${encodeURIComponent(`${f.from}T00:00:00+05:30`)}`);
  if (f.to) parts.push(`to=${encodeURIComponent(`${f.to}T23:59:59.999+05:30`)}`);
  return parts.join('&');
}

// Query string for the browser URL: plain dates, easy to read and share.
export function auditPageQuery(paging: Paging, f: AuditFilters) {
  const p = new URLSearchParams(pageQuery(paging));
  if (f.action) p.set('action', f.action);
  if (f.from) p.set('from', f.from);
  if (f.to) p.set('to', f.to);
  return p.toString();
}