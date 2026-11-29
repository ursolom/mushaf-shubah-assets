import { data } from './state.js';

const BASE = '../';
const REMOTE = 'https://raw.githubusercontent.com/ursolom/mushaf-shubah-assets/main/';
const getJson = f => fetch(BASE + f).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });

export async function loadData() {
  const [geo, notes, surahs, juz, manifest, timings] = await Promise.all([
    getJson('data/ayah_geometry.json'), getJson('data/margin_notes.json'), getJson('data/surahs.json'),
    getJson('data/juz.json'), getJson('manifest.json'), getJson('data/ayah_timings_deeban.json')]);
  Object.assign(data, { geo: geo.pages, notes: notes.pages, surahs, juz: juz.juz, timings, sizes: manifest.tiers.small.pages });
}

/** In dev everything is local. A production build ships the small tier; high and xl come from GitHub raw. */
export function imageUrl(tier, page) {
  const remote = import.meta.env.PROD && !__ALL_IMAGES__ && tier !== 'small';
  return `${remote ? REMOTE : BASE}images/${tier}/p_${String(page).padStart(3, '0')}.webp`;
}
