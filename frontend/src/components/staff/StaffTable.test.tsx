import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { changeUserRole, revokeUser } from '@/hooks/useUsers';
import { ApiError } from '@/lib/api';
import { renderWithIntl } from '@/test/render';
import type { StaffUser } from '@/types/user';
import { StaffTable } from './StaffTable';

vi.mock('@/hooks/useUsers', () => ({ changeUserRole: vi.fn(), revokeUser: vi.fn() }));

const items: StaffUser[] = [
  { id: 1, email: 'admin@lib.test', role: 'admin', created_at: '2026-12-01T00:00:00.000Z' },
  { id: 2, email: 'lib@lib.test', role: 'librarian', created_at: '2026-12-02T00:00:00.000Z' },
];

describe('StaffTable', () => {
  beforeEach(() => vi.clearAllMocks());

  it('locks the signed-in admin own row', () => {
    renderWithIntl(<StaffTable items={items} meId={1} />);
    expect((screen.getByLabelText('Role for admin@lib.test') as HTMLSelectElement).disabled).toBe(true);
    expect(screen.queryByRole('button', { name: 'Revoke access for admin@lib.test' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Revoke access for lib@lib.test' })).toBeTruthy();
  });

  it('changes a role', async () => {
    vi.mocked(changeUserRole).mockResolvedValue(undefined as never);
    renderWithIntl(<StaffTable items={items} meId={1} />);
    await userEvent.selectOptions(screen.getByLabelText('Role for lib@lib.test'), 'admin');
    expect(changeUserRole).toHaveBeenCalledWith(2, 'admin');
  });

  it('revokes after confirm', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(revokeUser).mockResolvedValue(undefined as never);
    renderWithIntl(<StaffTable items={items} meId={1} />);
    await userEvent.click(screen.getByRole('button', { name: 'Revoke access for lib@lib.test' }));
    expect(revokeUser).toHaveBeenCalledWith(2);
  });

  it('does not revoke when the confirm is declined', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    renderWithIntl(<StaffTable items={items} meId={1} />);
    await userEvent.click(screen.getByRole('button', { name: 'Revoke access for lib@lib.test' }));
    expect(revokeUser).not.toHaveBeenCalled();
  });

  it('shows the server error', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(revokeUser).mockRejectedValue(new ApiError(404, 'NOT_FOUND', 'User not found'));
    renderWithIntl(<StaffTable items={items} meId={1} />);
    await userEvent.click(screen.getByRole('button', { name: 'Revoke access for lib@lib.test' }));
    expect((await screen.findByRole('alert')).textContent).toContain('User not found');
  });
});