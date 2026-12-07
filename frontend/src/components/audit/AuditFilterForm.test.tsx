import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithIntl } from '@/test/render';
import { AuditFilterForm } from './AuditFilterForm';

const onApply = vi.fn();

describe('AuditFilterForm', () => {
  beforeEach(() => vi.clearAllMocks());

  it('applies the chosen action and dates', async () => {
    renderWithIntl(<AuditFilterForm value={{}} onApply={onApply} />);
    await userEvent.selectOptions(screen.getByLabelText('Action'), 'lost');
    fireEvent.change(screen.getByLabelText('From'), { target: { value: '2026-12-01' } });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '2026-12-07' } });
    await userEvent.click(screen.getByRole('button', { name: 'Apply filters' }));
    expect(onApply).toHaveBeenCalledWith({ action: 'lost', from: '2026-12-01', to: '2026-12-07' });
  });

  it('starts from the current filters', () => {
    renderWithIntl(<AuditFilterForm value={{ action: 'returned', from: '2026-12-01' }} onApply={onApply} />);
    expect((screen.getByLabelText('Action') as HTMLSelectElement).value).toBe('returned');
    expect((screen.getByLabelText('From') as HTMLInputElement).value).toBe('2026-12-01');
  });

  it('refuses a From date after the To date', async () => {
    renderWithIntl(<AuditFilterForm value={{}} onApply={onApply} />);
    fireEvent.change(screen.getByLabelText('From'), { target: { value: '2026-12-09' } });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '2026-12-01' } });
    await userEvent.click(screen.getByRole('button', { name: 'Apply filters' }));
    expect(await screen.findByText('The From date must be on or before the To date')).toBeTruthy();
    expect(onApply).not.toHaveBeenCalled();
  });

  it('clears everything', async () => {
    renderWithIntl(<AuditFilterForm value={{ action: 'lent', from: '2026-12-01' }} onApply={onApply} />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(onApply).toHaveBeenCalledWith({});
    expect((screen.getByLabelText('Action') as HTMLSelectElement).value).toBe('');
  });
});