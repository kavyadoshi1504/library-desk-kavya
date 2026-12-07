import { describe, expect, it } from 'vitest';
import { formatDateTime, formatMoney, formatNumber } from './format';
describe('formatMoney', () => {
  it('keeps the decimal text exact and groups thousands', () => {
    expect(formatMoney('1234.5', 'INR')).toBe('INR 1,234.50');
    expect(formatMoney('0.1', 'INR')).toBe('INR 0.10'); // a float would not be trusted with this
    expect(formatMoney('1.50', 'INR')).toBe('INR 1.50');
    expect(formatMoney('12345678901234567.89', 'INR')).toBe('INR 12,345,678,901,234,567.89');
  });
  it('shows a dash when there is no fine yet', () => {
    expect(formatMoney(null, null)).toBe('—');
  });
});
describe('formatDateTime', () => {
  it('shows India time, not UTC', () => {
    expect(formatDateTime('2026-12-07T10:30:00Z')).toMatch(/7 Dec 2026.*4:00/);
  });
});
describe('formatNumber', () => {
  it('groups digits the Indian way', () => {
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(1284)).toBe('1,284');
    expect(formatNumber(123456)).toBe('1,23,456');
  });
});
