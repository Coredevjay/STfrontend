import { describe, expect, it } from 'vitest';
import { formatRevenueAxisTick } from '@/components/instructor/RevenueChart';

describe('formatRevenueAxisTick', () => {
  it('shows values below 500 as their real amount, not "$0k"', () => {
    expect(formatRevenueAxisTick(0)).toBe('$0');
    expect(formatRevenueAxisTick(250)).toBe('$250');
    expect(formatRevenueAxisTick(499)).toBe('$499');
  });

  it('adds thousands separators', () => {
    expect(formatRevenueAxisTick(500)).toBe('$500');
    expect(formatRevenueAxisTick(1000)).toBe('$1,000');
    expect(formatRevenueAxisTick(4500)).toBe('$4,500');
  });

  it('drops fractional cents from axis ticks', () => {
    expect(formatRevenueAxisTick(1234.56)).toBe('$1,235');
  });
});
