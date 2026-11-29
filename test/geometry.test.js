import { describe, it, expect } from 'vitest';
import { joinSegs, pageOfAyah, containing, ayahOrder, clampPage } from '../demo/src/geometry.js';
import { normalize, AR } from '../demo/src/text.js';

describe('joinSegs', () => {
  it('makes consecutive lines of an ayah meet in the middle of the gap', () => {
    const [a, b, c] = joinSegs([[0.1, 0.10, 0.9, 0.15], [0.1, 0.17, 0.9, 0.22], [0.1, 0.24, 0.5, 0.29]]);
    expect(a.rect[3]).toBeCloseTo(0.16); expect(b.rect[1]).toBeCloseTo(0.16);
    expect(b.rect[3]).toBeCloseTo(0.23); expect(c.rect[1]).toBeCloseTo(0.23);
    expect([a.joinedPrev, a.joinedNext, b.joinedPrev, b.joinedNext, c.joinedPrev, c.joinedNext]).toEqual([false, true, true, true, true, false]);
  });
  it('does not mutate the input and sorts by top edge', () => {
    const input = [[0, 0.5, 1, 0.55], [0, 0.4, 1, 0.45]];
    const out = joinSegs(input);
    expect(input[0]).toEqual([0, 0.5, 1, 0.55]);
    expect(out[0].rect[1]).toBe(0.4);
  });
  it('leaves far-apart or horizontally disjoint segs alone', () => {
    expect(joinSegs([[0, 0.1, 1, 0.15], [0, 0.5, 1, 0.55]]).some(s => s.joinedNext)).toBe(false);
    expect(joinSegs([[0, 0.1, 0.4, 0.15], [0.6, 0.16, 1, 0.21]]).some(s => s.joinedNext)).toBe(false);
  });
});

describe('lookups', () => {
  const geo = { 1: { ayahs: [{ s: 1, a: 1, segs: [] }, { s: 1, a: 2, segs: [] }] }, 2: { ayahs: [{ s: 2, a: 1, segs: [] }] } };
  it('finds the page of an ayah', () => { expect(pageOfAyah(geo, '2:1')).toBe(2); expect(pageOfAyah(geo, '9:9')).toBeNull(); });
  it('lists ayahs in reading order', () => { expect(ayahOrder(geo)).toEqual(['1:1', '1:2', '2:1']); });
  it('finds the surah containing a page', () => {
    const list = [{ p: 1 }, { p: 2 }, { p: 50 }];
    expect(containing(list, x => x.p, 49)).toEqual({ p: 2 });
    expect(containing(list, x => x.p, 50)).toEqual({ p: 50 });
  });
  it('clamps pages', () => { expect(clampPage(0)).toBe(1); expect(clampPage(999)).toBe(604); expect(clampPage(NaN)).toBe(1); });
});

describe('text', () => {
  it('normalises Arabic for search', () => { expect(normalize('الْبَقَرَة')).toBe(normalize('البقره')); expect(normalize('آل عمران')).toBe('ال عمران'); expect(normalize('٢٥٥')).toBe('255'); });
  it('writes Arabic-Indic digits', () => { expect(AR(260)).toBe('٢٦٠'); });
});
