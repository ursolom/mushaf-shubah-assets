// Floating audio footer: surah + ayah count, play/pause, previous/next ayah, speed pill, page pill.
import { data, state } from './state.js';
import { ayahOrder } from './geometry.js';
import { AR } from './text.js';
import { getPref, setPref } from './prefs.js';
import { playAyah, pause, resume, hasClip, cycleSpeed, onAudioState, isPlaying } from './audio.js';

const $ = id => document.getElementById(id);
let order = [];

export function initPlayer(select) {
  order = ayahOrder(data.geo);
  const playKey = key => { select(key); const [s, a] = key.split(':').map(Number); playAyah(s, a); };
  const current = () => state.sel || (data.geo[state.page]?.ayahs[0] && `${data.geo[state.page].ayahs[0].s}:${data.geo[state.page].ayahs[0].a}`);
  const step = d => { const i = order.indexOf(current()); const k = order[i + d]; if (k) playKey(k); };

  $('p-play').onclick = () => {
    if (isPlaying()) pause();
    else if (hasClip() && state.sel) resume();
    else { const k = current(); if (k) playKey(k); }
  };
  $('p-prev').onclick = () => step(-1);
  $('p-next').onclick = () => step(1);
  $('p-fold').onclick = () => {
    const folded = $('player').classList.toggle('folded');
    $('p-fold').setAttribute('aria-expanded', !folded); $('p-fold').setAttribute('aria-label', folded ? 'فتح المشغل' : 'طي المشغل');
  };
  $('p-rate').onclick = () => { $('p-rate').textContent = cycleSpeed() + 'x'; };

  const cont = $('p-cont');
  cont.setAttribute('aria-pressed', String(getPref('continue', true)));
  cont.onclick = () => { const on = cont.getAttribute('aria-pressed') !== 'true'; cont.setAttribute('aria-pressed', String(on)); setPref('continue', on); };

  onAudioState(({ playing, error, ended }) => {
    if (ended && cont.getAttribute('aria-pressed') === 'true') step(1); // keep going with the next ayah
    $('p-play').classList.toggle('is-playing', playing);
    $('p-play').setAttribute('aria-label', playing ? 'إيقاف' : 'تشغيل');
    if (error) $('p-sub').textContent = error;
    else renderPlayer();
  });
}

/** Title line follows the selected ayah, or the first ayah on the page. */
export function renderPlayer() {
  const key = state.sel || '', first = data.geo[state.page]?.ayahs[0];
  const s = +(key.split(':')[0] || (first && first.s) || 1);
  const info = data.surahs.find(x => x.n === s);
  $('p-surah').textContent = info ? info.name : '';
  $('p-sub').textContent = key ? `الآية ${AR(key.split(':')[1])} من ${AR(info?.a ?? '')} · الشيخ أحمد ديبان` : `${AR(info?.a ?? '')} آية · الشيخ أحمد ديبان`;
  const n = data.notes[state.page];
  $('page-pill').textContent = `صفحة ${AR(state.page)}${n?.juz ? ` · جزء ${AR(n.juz)}` : ''}`;
}
