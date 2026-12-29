import { describe, expect, it } from 'vitest';
import { slugify } from './slugify';

describe('slugify', () => {
  it('keeps Persian letters in filenames', () => {
    expect(slugify('فضای کاری تیم')).toBe('فضای-کاری-تیم');
  });

  it('does not treat "$&" as a replacement token later', () => {
    expect(slugify('Cost $& fees')).toBe('cost-fees');
  });
});
