// Pure geometry and lookup logic (no DOM). Rects are [x0, y0, x1, y1] as page fractions 0..1.

const overlapsX = (a, b) => a[0] < b[2] && b[0] < a[2];

/**
 * Turn the line rects (segs) of ONE ayah into boxes that touch.
 * Consecutive lines meet at the middle of the gap between them (no overlap, so a translucent fill never doubles).
 * `joinedPrev` / `joinedNext` tell the renderer which edges are shared. Segs that do not overlap
 * horizontally, or sit more than `maxGap` apart, are left alone.
 */
export function joinSegs(segs, maxGap = 0.03) {
  const out = [...segs].sort((a, b) => a[1] - b[1]).map(r => ({ rect: [...r], joinedPrev: false, joinedNext: false }));
  for (let i = 1; i < out.length; i++) {
    const prev = out[i - 1], cur = out[i], gap = cur.rect[1] - prev.rect[3];
    if (gap > maxGap || !overlapsX(prev.rect, cur.rect)) continue;
    const mid = (prev.rect[3] + cur.rect[1]) / 2;
    prev.rect[3] = cur.rect[1] = mid;
    prev.joinedNext = cur.joinedPrev = true;
  }
  return out;
}

/** Page number that holds ayah "surah:ayah", or null. `geo` is { [page]: { ayahs: [{s, a, segs}] } }. */
export function pageOfAyah(geo, key) {
  for (const p of Object.keys(geo)) if (geo[p].ayahs.some(a => a.s + ':' + a.a === key)) return +p;
  return null;
}

/** Last item whose start page is <= page (surah or juz that contains the page). `list` is ordered by start page. */
export function containing(list, startPage, page) {
  let hit = null;
  for (const it of list) if (startPage(it) <= page) hit = it;
  return hit;
}

export const clampPage = (p, max = 604) => Math.min(max, Math.max(1, p | 0 || 1));

/** Every ayah key in reading order, e.g. ["1:1", "1:2", ...]. `geo` is keyed by page number. */
export function ayahOrder(geo) {
  return Object.keys(geo).map(Number).sort((a, b) => a - b).flatMap(p => geo[p].ayahs.map(a => a.s + ':' + a.a));
}
