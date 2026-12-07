import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { lend } from '@/hooks/useLoans';
import { ApiError } from '@/lib/api';
import { renderWithIntl } from '@/test/render';
import { LendForm } from './LendForm';

vi.mock('@/hooks/useLoans', () => ({ lend: vi.fn() }));
vi.mock('@/hooks/useMembers', () => ({
  useMembers: () => ({ data: { items: [{ id: 3, name: 'Demo Member' }] }, error: undefined, mutate: vi.fn() }),
}));

describe('LendForm', () => {
  beforeEach(() => vi.clearAllMocks());

  it('keeps Lend disabled until a member is chosen', () => {
    renderWithIntl(<LendForm bookId={1} />);
    expect((screen.getByRole('button', { name: 'Lend' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('lends and announces the due date', async () => {
    vi.mocked(lend).mockResolvedValue({ due_at: '2026-12-21T00:00:00Z' } as never);
    renderWithIntl(<LendForm bookId={1} />);
    await userEvent.selectOptions(screen.getByLabelText('Member'), 'Demo Member');
    await userEvent.click(screen.getByRole('button', { name: 'Lend' }));
    expect(lend).toHaveBeenCalledWith({ book_id: 1, member_id: 3 });
    expect((await screen.findByRole('status')).textContent).toContain('Lent. Due');
  });

  it('shows the server error', async () => {
    vi.mocked(lend).mockRejectedValue(new ApiError(409, 'CONFLICT', 'Member has reached the loan limit'));
    renderWithIntl(<LendForm bookId={1} />);
    await userEvent.selectOptions(screen.getByLabelText('Member'), 'Demo Member');
    await userEvent.click(screen.getByRole('button', { name: 'Lend' }));
    expect((await screen.findByRole('alert')).textContent).toContain('Member has reached the loan limit');
  });
});