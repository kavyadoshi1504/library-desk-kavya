import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createUser } from '@/hooks/useUsers';
import { ApiError } from '@/lib/api';
import { renderWithIntl } from '@/test/render';
import { AddStaffForm } from './AddStaffForm';

vi.mock('@/hooks/useUsers', () => ({ createUser: vi.fn() }));

async function fill(email: string, password: string) {
  await userEvent.type(screen.getByLabelText('Email'), email);
  await userEvent.type(screen.getByLabelText('Password'), password);
}

describe('AddStaffForm', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rejects a short password without calling the API', async () => {
    renderWithIntl(<AddStaffForm />);
    await fill('new@lib.test', 'short');
    await userEvent.click(screen.getByRole('button', { name: 'Add staff account' }));
    expect(await screen.findByText('Password must be at least 10 characters')).toBeTruthy();
    expect(createUser).not.toHaveBeenCalled();
  });

  it('rejects an invalid email', async () => {
    renderWithIntl(<AddStaffForm />);
    await fill('nope', 'long-enough-pw');
    await userEvent.click(screen.getByRole('button', { name: 'Add staff account' }));
    expect(await screen.findByText('Enter a valid email address')).toBeTruthy();
    expect(createUser).not.toHaveBeenCalled();
  });

  it('creates a librarian by default', async () => {
    vi.mocked(createUser).mockResolvedValue(undefined as never);
    renderWithIntl(<AddStaffForm />);
    await fill('new@lib.test', 'long-enough-pw');
    await userEvent.click(screen.getByRole('button', { name: 'Add staff account' }));
    expect(createUser).toHaveBeenCalledWith({ email: 'new@lib.test', password: 'long-enough-pw', role: 'librarian' });
  });

  it('can create an admin', async () => {
    vi.mocked(createUser).mockResolvedValue(undefined as never);
    renderWithIntl(<AddStaffForm />);
    await fill('boss@lib.test', 'long-enough-pw');
    await userEvent.selectOptions(screen.getByLabelText('Role'), 'admin');
    await userEvent.click(screen.getByRole('button', { name: 'Add staff account' }));
    expect(createUser).toHaveBeenCalledWith({ email: 'boss@lib.test', password: 'long-enough-pw', role: 'admin' });
  });

  it('shows the server error for a duplicate email', async () => {
    vi.mocked(createUser).mockRejectedValue(new ApiError(409, 'CONFLICT', 'A user with this email already exists'));
    renderWithIntl(<AddStaffForm />);
    await fill('dup@lib.test', 'long-enough-pw');
    await userEvent.click(screen.getByRole('button', { name: 'Add staff account' }));
    expect(await screen.findByText('A user with this email already exists')).toBeTruthy();
  });
});