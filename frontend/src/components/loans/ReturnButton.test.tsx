import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loseLoan, returnLoan } from '@/hooks/useLoans';
import { ApiError } from '@/lib/api';
import { renderWithIntl } from '@/test/render';
import { ReturnButton } from './ReturnButton';

vi.mock('@/hooks/useLoans', () => ({ returnLoan: vi.fn(), loseLoan: vi.fn() }));

describe('ReturnButton', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns the loan', async () => {
    vi.mocked(returnLoan).mockResolvedValue(undefined as never);
    renderWithIntl(<ReturnButton loanId={7} bookTitle="Dune" />);
    await userEvent.click(screen.getByRole('button', { name: 'Return: Dune' }));
    expect(returnLoan).toHaveBeenCalledWith(7);
  });

  it('shows the server error', async () => {
    vi.mocked(returnLoan).mockRejectedValue(new ApiError(409, 'CONFLICT', 'Loan already returned'));
    renderWithIntl(<ReturnButton loanId={7} bookTitle="Dune" />);
    await userEvent.click(screen.getByRole('button', { name: 'Return: Dune' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Loan already returned');
  });

  it('does not mark lost when the confirm is declined', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    renderWithIntl(<ReturnButton loanId={7} bookTitle="Dune" kind="lose" />);
    await userEvent.click(screen.getByRole('button', { name: 'Mark lost: Dune' }));
    expect(loseLoan).not.toHaveBeenCalled();
  });
});