import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithIntl } from '@/test/render';
import type { Dashboard } from '@/types/dashboard';
import { DashboardSummary } from './DashboardSummary';

const data: Dashboard = {
  books: 1284,
  members: 42,
  loans_out: 9,
  overdue: 3,
  fines_charged: [{ currency: 'INR', amount: '1234.5' }],
};

// the figure that sits under a label
const figure = (label: string) =>
  within(screen.getByText(label).closest('div') as HTMLElement);

describe('DashboardSummary', () => {
  it('shows the five numbers with their labels', () => {
    renderWithIntl(<DashboardSummary data={data} />);
    expect(figure('Books').getByText('1,284')).toBeTruthy();
    expect(figure('Members').getByText('42')).toBeTruthy();
    expect(figure('Loans out').getByText('9')).toBeTruthy();
    expect(figure('Overdue loans').getByText('3')).toBeTruthy();
    expect(figure('Fines charged').getByText('INR 1,234.50')).toBeTruthy();
  });

  it('says in words that overdue loans need follow-up', () => {
    renderWithIntl(<DashboardSummary data={data} />);
    expect(screen.getByText('Needs follow-up')).toBeTruthy();
    expect(screen.queryByText('Nothing overdue')).toBeNull();
  });

  it('says in words when nothing is overdue', () => {
    renderWithIntl(<DashboardSummary data={{ ...data, overdue: 0 }} />);
    expect(screen.getByText('Nothing overdue')).toBeTruthy();
    expect(screen.queryByText('Needs follow-up')).toBeNull();
  });

  it('shows a dash when no fines have been charged', () => {
    renderWithIntl(<DashboardSummary data={{ ...data, fines_charged: [] }} />);
    expect(figure('Fines charged').getByText('—')).toBeTruthy();
  });

  it('lists each currency on its own line', () => {
    renderWithIntl(
      <DashboardSummary
        data={{
          ...data,
          fines_charged: [
            { currency: 'INR', amount: '9.50' },
            { currency: 'USD', amount: '2.00' },
          ],
        }}
      />,
    );
    expect(screen.getByText('INR 9.50')).toBeTruthy();
    expect(screen.getByText('USD 2.00')).toBeTruthy();
  });

  it('is a labelled list of terms and values', () => {
    const { container } = renderWithIntl(<DashboardSummary data={data} />);
    expect(container.querySelectorAll('dt')).toHaveLength(5);
    expect(container.querySelectorAll('dd')).toHaveLength(5);
  });
});