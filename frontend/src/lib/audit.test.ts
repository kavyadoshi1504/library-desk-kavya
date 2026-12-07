import { describe, expect, it } from 'vitest';
import { auditPageQuery, auditQuery, parseAuditFilters } from './audit';

const paging = { page: 2, pageSize: 20 };

describe('parseAuditFilters', () => {
  it('keeps valid values', () => {
    expect(parseAuditFilters({ action: 'lost', from: '2026-12-01', to: '2026-12-07' })).toEqual({
      action: 'lost',
      from: '2026-12-01',
      to: '2026-12-07',
    });
  });

  it('drops anything the API would reject', () => {
    expect(parseAuditFilters({ action: 'stolen', from: 'yesterday', to: '2026-13-45' })).toEqual({
      action: undefined,
      from: undefined,
      to: undefined,
    });
  });
});

describe('auditQuery', () => {
  it('has only paging when there are no filters', () => {
    expect(auditQuery(paging, {})).toBe('page=2&page_size=20');
  });

  it('turns dates into India-time timestamps with the + encoded', () => {
    const q = auditQuery(paging, { action: 'lent', from: '2026-12-01', to: '2026-12-07' });
    expect(q).toContain('action=lent');
    expect(q).toContain('from=2026-12-01T00%3A00%3A00%2B05%3A30');
    expect(q).toContain('to=2026-12-07T23%3A59%3A59.999%2B05%3A30');
    expect(q).not.toContain('+');
  });
});

describe('auditPageQuery', () => {
  it('keeps plain dates in the browser URL', () => {
    expect(auditPageQuery(paging, { action: 'returned', from: '2026-12-01' })).toBe(
      'page=2&page_size=20&action=returned&from=2026-12-01',
    );
  });
});