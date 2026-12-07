import { describe, expect, it } from 'vitest';
import { isValidRating } from '@/lib/ratings';

describe('ratings', () => {
  it('accepts half points from 0.5 to 10 only', () => {
    expect([0.5, 7, 7.5, 10].every(isValidRating)).toBe(true);
    expect([0, 7.3, 10.5, '7', null].some(isValidRating)).toBe(false);
  });
});
