import { describe, expect, it } from 'vitest';
import { enrollmentCodeSchema } from './enrollment-code';

describe('enrollmentCodeSchema', () => {
  it('accepts a valid code and normalises it to upper case', () => {
    const result = enrollmentCodeSchema.safeParse({ code: ' gift-2026 ' });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.code).toBe('GIFT-2026');
  });

  it('rejects an empty code', () => {
    const result = enrollmentCodeSchema.safeParse({ code: '   ' });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0].message).toBe('Enter an enrollment code.');
  });

  it('rejects codes shorter than 4 characters', () => {
    expect(enrollmentCodeSchema.safeParse({ code: 'ab3' }).success).toBe(false);
  });

  it('rejects codes longer than 32 characters', () => {
    expect(enrollmentCodeSchema.safeParse({ code: 'A'.repeat(33) }).success).toBe(false);
  });

  it('rejects characters other than letters, numbers and dashes', () => {
    expect(enrollmentCodeSchema.safeParse({ code: 'ABC_123' }).success).toBe(false);
    expect(enrollmentCodeSchema.safeParse({ code: 'ABC 123' }).success).toBe(false);
  });
});
