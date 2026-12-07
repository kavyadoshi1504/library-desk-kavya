import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithIntl } from '@/test/render';
import type { AuditEvent } from '@/types/audit';
import { AuditTable } from './AuditTable';

const events: AuditEvent[] = [
  {
    id: 2,
    loan_id: 10,
    action: 'returned',
    from_status: 'borrowed',
    to_status: 'returned',
    created_at: '2026-12-07T10:30:00.000Z',
    actor: { id: 2, email: 'lib@lib.test', role: 'librarian' },
    book: { id: 5, title: 'Dune' },
    member: { id: 6, name: 'Asha' },
  },
  {
    id: 1,
    loan_id: 10,
    action: 'lent',
    from_status: null,
    to_status: 'borrowed',
    created_at: '2026-12-01T10:30:00.000Z',
    actor: null,
    book: { id: 5, title: 'Dune' },
    member: { id: 6, name: 'Asha' },
  },
];

describe('AuditTable', () => {
  it('shows who did what to which book, and when', () => {
    renderWithIntl(<AuditTable events={events} />);
    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.getAllByText('Dune')).toHaveLength(2);
    expect(screen.getAllByText('Asha')).toHaveLength(2);
    expect(screen.getByText('Returned')).toBeTruthy();
    expect(screen.getByText('Lent')).toBeTruthy();
    expect(screen.getByText(/lib@lib.test/)).toBeTruthy();
    expect(screen.getAllByText('#10')).toHaveLength(2);
  });

  it('says Unknown when no actor was recorded', () => {
    renderWithIntl(<AuditTable events={events} />);
    expect(screen.getByText('Unknown')).toBeTruthy();
  });

  it('puts the date in a time element', () => {
    const { container } = renderWithIntl(<AuditTable events={events} />);
    expect(container.querySelector('time[datetime="2026-12-07T10:30:00.000Z"]')).toBeTruthy();
  });
});