// Margin notes (هامش المصحف): a dialog opened from the header (popover on desktop, bottom sheet on mobile).
import { data, state } from './state.js';

const $ = id => document.getElementById(id);
let back;

function build() {
  back = document.createElement('div'); back.className = 'pk-back'; back.hidden = true;
  back.innerHTML = `<div class="pk notes" role="dialog" aria-label="هامش المصحف"><div class="pk-h"><b>هامش المصحف</b><button type="button" class="pk-x" aria-label="إغلاق">&times;</button></div><div class="notes__body" id="notes"></div></div>`;
  document.body.appendChild(back);
  back.addEventListener('pointerdown', e => { if (e.target === back) closeNotes(); });
  back.querySelector('.pk-x').onclick = closeNotes;
  addEventListener('keydown', e => { if (e.key === 'Escape') closeNotes(); });
}
function closeNotes() { back.hidden = true; $('notes-btn').focus({ preventScroll: true }); }

export function initNotes() {
  build();
  $('notes-btn').onclick = () => { back.hidden = !back.hidden; };
}

export function renderNotes() {
  const n = data.notes[state.page] || { notes: [] };
  const ok = n.notes.filter(x => x.status === 'reads_agree');
  const hidden = n.notes.length - ok.length;
  $('notes').innerHTML = ok.map(x => `<div>${x.word ? `<b>${x.word}</b><br>` : ''}${x.meaning}</div>`).join('')
    + (hidden ? `<div><small>${hidden} ملاحظة تحتاج مراجعة (غير معروضة)</small></div>` : '');
  $('notes-btn').hidden = !n.notes.length;
  if (!n.notes.length && back) back.hidden = true;
}
