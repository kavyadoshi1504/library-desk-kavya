import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useMe } from '@/hooks/useMe';
import { PermissionGate } from './PermissionGate';

vi.mock('@/hooks/useMe', () => ({ useMe: vi.fn() }));
const as = (permission: string[] | null) =>
  vi.mocked(useMe).mockReturnValue({ data: permission ? { permission } : undefined } as never);

describe('PermissionGate', () => {
  it('shows children with the permission', () => {
    as(['loans.manage']);
    render(<PermissionGate permission="loans.manage">secret</PermissionGate>);
    expect(screen.getByText('secret')).toBeTruthy();
  });

  it('shows the fallback without it', () => {
    as(['books.view']);
    render(<PermissionGate permission="loans.manage" fallback="nope">secret</PermissionGate>);
    expect(screen.queryByText('secret')).toBeNull();
    expect(screen.getByText('nope')).toBeTruthy();
  });

  it('hides children while the user is still loading', () => {
    as(null);
    render(<PermissionGate permission="loans.manage">secret</PermissionGate>);
    expect(screen.queryByText('secret')).toBeNull();
  });
});