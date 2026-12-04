import { describe, expect, it } from 'vitest';
import { sampleIds } from '../src/sample.js';

const ids = Array.from({ length: 40 }, (_, i) => String(i + 1));

describe('sampleIds', () => {
  it('gives the same sample for the same seed', () => {
    expect(sampleIds(ids, { seed: 'nov', size: 8 })).toEqual(sampleIds(ids, { seed: 'nov', size: 8 }));
  });

  it('does not depend on the order or repeats in the input', () => {
    const shuffled = [...ids].reverse().concat(ids.slice(0, 5));
    expect(sampleIds(shuffled, { seed: 'nov', size: 8 })).toEqual(
      sampleIds(ids, { seed: 'nov', size: 8 }),
    );
  });

  it('changes with the seed', () => {
    const results = new Set(
      ['a', 'b', 'c', 'd', 'e', 'f'].map((seed) => sampleIds(ids, { seed, size: 8 }).join(',')),
    );
    expect(results.size).toBeGreaterThan(1);
  });

  it('returns the requested number of distinct ids from the input, sorted', () => {
    const sample = sampleIds(ids, { seed: 'nov', size: 8 });
    expect(sample).toHaveLength(8);
    expect(new Set(sample).size).toBe(8);
    expect(sample.every((id) => ids.includes(id))).toBe(true);
    expect(sample).toEqual([...sample].sort((a, b) => Number(a) - Number(b)));
  });

  it('takes a percentage, rounding up', () => {
    expect(sampleIds(ids.slice(0, 25), { seed: 's', percent: 10 })).toHaveLength(3);
    expect(sampleIds(ids, { seed: 's', percent: 100 })).toHaveLength(40);
    expect(sampleIds(['1'], { seed: 's', percent: 1 })).toEqual(['1']);
  });

  it('handles small and empty pools', () => {
    expect(sampleIds(['1', '2'], { seed: 's', size: 10 })).toEqual(['1', '2']);
    expect(sampleIds(ids, { seed: 's', size: 0 })).toEqual([]);
    expect(sampleIds([], { seed: 's', percent: 10 })).toEqual([]);
  });

  it('rejects unclear or bad options', () => {
    expect(() => sampleIds(ids, { seed: 's' })).toThrow(/either size or percent/);
    expect(() => sampleIds(ids, { seed: 's', size: 1, percent: 10 })).toThrow(/either/);
    expect(() => sampleIds(ids, { seed: 's', size: -1 })).toThrow(RangeError);
    expect(() => sampleIds(ids, { seed: 's', size: 1.5 })).toThrow(RangeError);
    expect(() => sampleIds(ids, { seed: 's', percent: 0 })).toThrow(RangeError);
    expect(() => sampleIds(ids, { seed: 's', percent: 101 })).toThrow(RangeError);
  });

  it('excludes given ids before sampling', () => {
    const sample = sampleIds(ids, { seed: 'nov', size: 8, exclude: ['1', '2', '3'] });
    expect(sample).toHaveLength(8);
    expect(sample).not.toContain('1');
    expect(sample).not.toContain('2');
    expect(sample).not.toContain('3');
  });

  it('gives the same result when exclude list has the same members, regardless of order', () => {
    const a = sampleIds(ids, { seed: 'nov', size: 8, exclude: ['5', '10', '15'] });
    const b = sampleIds(ids, { seed: 'nov', size: 8, exclude: ['15', '5', '10'] });
    expect(a).toEqual(b);
  });

  it('excludes duplicates silently', () => {
    const sample = sampleIds(ids, { seed: 'nov', size: 8, exclude: ['1', '1', '2'] });
    expect(sample).not.toContain('1');
    expect(sample).not.toContain('2');
  });
});
