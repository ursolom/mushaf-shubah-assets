import './styles/main.css';
import { state, data } from './state.js';
import { loadData } from './data.js';
import { buildSlides, syncSlides, paint } from './render.js';
import { createSlider } from './slider.js';
import { initControls } from './controls.js';
import { initNotes, renderNotes } from './notes.js';
import { initPlayer, renderPlayer } from './player.js';
import { initTheme } from './theme.js';
import { playAyah, pause } from './audio.js';
import { getPref, setPref } from './prefs.js';
import { pageOfAyah, clampPage } from './geometry.js';

const $ = id => document.getElementById(id);
let slider, syncControls = () => {};

/** Single entry point for "show this page (and optionally select this ayah)". */
function show(page, ayahKey) {
  state.page = clampPage(page);
  if (ayahKey) state.sel = ayahKey;
  $('page').value = state.page;
  slider.go(state.page);
  syncSlides(state.page);
  renderNotes(); renderPlayer(); syncControls();
}
function selectAyah(key) { state.sel = key; $('ayah').value = key; paint(); renderPlayer(); }
function setTier(tier) { state.tier = tier; setPref('tier', tier); show(state.page); }
function deselect() { state.sel = null; $('ayah').value = ''; paint(); renderPlayer(); pause(); }

async function start() {
  await loadData();
  // Optional URL hash: #p=44&t=high&a=2:255&d=1&play=2:255
  const h = new URLSearchParams(location.hash.slice(1));
  initTheme(h, $('theme'));
  state.tier = h.get('t') || getPref('tier', 'small');
  state.page = clampPage(+h.get('p') || 1);

  buildSlides($('slides'));
  slider = createSlider($('slider'), {
    startPage: state.page,
    onPage: p => { if (p !== state.page) show(p); },
    // tapping the selected ayah again clears the selection and stops the audio
    onSelectAyah: key => { if (key === state.sel) { deselect(); return; } selectAyah(key); const [s, a] = key.split(':').map(Number); playAyah(s, a); },
  });
  syncControls = initControls({ goToPage: p => show(p), setTier });
  initNotes();
  initPlayer(key => { const p = pageOfAyah(data.geo, key); if (p && p !== state.page) show(p, key); else selectAyah(key); });

  $('page').onchange = () => show(+$('page').value);
  $('prev').onclick = () => show(state.page - 1);
  $('next').onclick = () => show(state.page + 1);
  $('ayah').onchange = () => { const key = $('ayah').value.trim(), p = pageOfAyah(data.geo, key); if (p) show(p, key); };

  addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('.pk-back:not([hidden])') && state.sel) deselect(); });

  show(state.page, h.get('a'));
  if (h.get('play')) playAyah(...h.get('play').split(':').map(Number));
}

start().catch(e => { $('page-pill').textContent = 'load error: ' + e.message; });
