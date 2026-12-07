import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createBook, lookupIsbn } from '@/hooks/useBooks';
import { ApiError } from '@/lib/api';
import { renderWithIntl } from '@/test/render';
import { BookForm } from './BookForm';
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/hooks/useBook', () => ({ updateBook: vi.fn() }));
vi.mock('@/hooks/useBooks', () => ({ createBook: vi.fn(), lookupIsbn: vi.fn() }));
describe('BookForm', () => {
  beforeEach(() => vi.clearAllMocks());
  it('asks for the required fields', async () => {
    renderWithIntl(<BookForm />);
    await userEvent.click(screen.getByRole('button', { name: 'Add book' }));
    expect(await screen.findByText('Title is required')).toBeTruthy();
    expect(screen.getByText('Author name is required')).toBeTruthy();
    expect(createBook).not.toHaveBeenCalled();
  });
  it('fills the title and authors from an ISBN lookup', async () => {
    vi.mocked(lookupIsbn).mockResolvedValue({ title: 'Dune', authors: ['Frank Herbert', 'Brian Herbert'] });
    renderWithIntl(<BookForm />);
    await userEvent.type(screen.getByLabelText('ISBN'), '978-0-441-17271-9');
    await userEvent.click(screen.getByRole('button', { name: 'Look up' }));
    await waitFor(() => expect((screen.getByLabelText('Title') as HTMLInputElement).value).toBe('Dune'));
    expect((screen.getByLabelText('Author 1') as HTMLInputElement).value).toBe('Frank Herbert');
    expect((screen.getByLabelText('Author 2') as HTMLInputElement).value).toBe('Brian Herbert');
    expect(lookupIsbn).toHaveBeenCalledWith('9780441172719'); // dashes removed
  });
  it('shows a server error on the field it names', async () => {
    vi.mocked(createBook).mockRejectedValue(new ApiError(409, 'CONFLICT', 'A book with this isbn already exists'));
    renderWithIntl(<BookForm />);
    await userEvent.type(screen.getByLabelText('ISBN'), '9780441172719');
    await userEvent.type(screen.getByLabelText('Title'), 'Dune');
    await userEvent.type(screen.getByLabelText('Author 1'), 'Frank Herbert');
    await userEvent.click(screen.getByRole('button', { name: 'Add book' }));
    expect(await screen.findByText('A book with this isbn already exists')).toBeTruthy();
    expect(screen.getByLabelText('ISBN').getAttribute('aria-invalid')).toBe('true');
  });
});
