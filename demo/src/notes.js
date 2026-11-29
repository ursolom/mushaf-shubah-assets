// Margin notes (هامش المصحف): a panel beside the page (below it on narrow screens), visible by default, hideable.
import { data, state } from './state.js';
import { getPref, setPref } from './prefs.js';

const $ = id => document.getElementById(id);

function setHidden(hidden) {
  document.body.classList.toggle('notes-hidden', hidden);
  $('notes-btn').setAttribute('aria-pressed', String(!hidden));
  setPref('notesHidden', hidden);
}

export function initNotes() {
  setHidden(getPref('notesHidden', false));
  const toggle = () => setHidden(!document.body.classList.contains('notes-hidden'));
  $('notes-btn').onclick = toggle;
  $('notes-hide').onclick = toggle;
}

/** Fills the panel for the current page. Pages without notes show neither the panel nor the toggle. */
export function renderNotes() {
  const n = data.notes[state.page] || { notes: [] };
  const ok = n.notes.filter(x => x.status === 'reads_agree');
  const hidden = n.notes.length - ok.length;
  $('notes').innerHTML = ok.map(x => `<div class="note">${x.word ? `<b>${x.word}</b>` : ''}<span>${x.meaning}</span></div>`).join('')
    + (hidden ? `<div class="note"><small>${hidden} ملاحظة تحتاج مراجعة (غير معروضة)</small></div>` : '');
  $('notes-panel').hidden = !n.notes.length;
  $('notes-btn').hidden = !n.notes.length;
}
