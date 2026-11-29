import { normalize } from './text.js';

// Small custom picker: no native <select>. Popover under the button on desktop, bottom sheet on mobile.
// Keyboard: Enter/Space/ArrowDown on the button opens; type to search; Up/Down/Home/End move; Enter picks; Esc closes.
const mobile = () => matchMedia('(max-width:700px)').matches;
let uid = 0;

export function createPicker({ button, title, items, searchable = false, placeholder = '', onPick }) {
  const id = 'pk' + (++uid);
  const valEl = button.querySelector('.pick-val');
  let value = null, open = false, active = -1, shown = items;

  const back = document.createElement('div'); back.className = 'pk-back'; back.hidden = true;
  back.innerHTML = `<div class="pk" role="dialog" aria-label="${title}">
    <div class="pk-h"><b>${title}</b><button type="button" class="pk-x" aria-label="إغلاق">&times;</button></div>
    ${searchable ? `<input class="pk-s" type="search" role="combobox" aria-expanded="true" aria-controls="${id}" autocomplete="off" placeholder="${placeholder}" aria-label="${placeholder || title}">` : ''}
    <ul class="pk-l" id="${id}" role="listbox" tabindex="-1" aria-label="${title}"></ul></div>`;
  document.body.appendChild(back);
  const box = back.querySelector('.pk'), list = back.querySelector('.pk-l'), search = back.querySelector('.pk-s');
  const focusEl = search || list;

  const render = () => {
    list.innerHTML = shown.map((it, i) => `<li role="option" id="${id}-${i}" data-i="${i}" aria-selected="${it.value === value}"><span class="o-l">${it.label}</span>${it.sub ? `<small>${it.sub}</small>` : ''}</li>`).join('')
      || '<li class="empty" aria-disabled="true">لا نتائج</li>';
  };
  const setActive = (i, scroll = true) => {
    active = Math.max(-1, Math.min(shown.length - 1, i));
    list.querySelectorAll('.act').forEach(e => e.classList.remove('act'));
    const el = list.children[active];
    if (el && active >= 0) { el.classList.add('act'); focusEl.setAttribute('aria-activedescendant', el.id); if (scroll) el.scrollIntoView({ block: 'nearest' }); }
    else focusEl.removeAttribute('aria-activedescendant');
  };
  const place = () => {
    if (mobile()) { box.style.cssText = ''; return; }
    const r = button.getBoundingClientRect(), w = Math.max(r.width, 280);
    const left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8));
    box.style.cssText = `left:${left}px;top:${r.bottom + 6}px;width:${w}px;max-height:${Math.max(220, innerHeight - r.bottom - 20)}px`;
  };
  const pick = i => { const it = shown[i]; if (!it) return; close(); onPick(it.value); };
  function openIt() {
    if (open) return; open = true;
    shown = items; if (search) search.value = '';
    render(); place(); back.hidden = false; button.setAttribute('aria-expanded', 'true');
    const cur = shown.findIndex(x => x.value === value); setActive(cur < 0 ? 0 : cur);
    focusEl.focus({ preventScroll: true });
  }
  function close(refocus = true) {
    if (!open) return; open = false; back.hidden = true; button.setAttribute('aria-expanded', 'false');
    if (refocus) button.focus({ preventScroll: true });
  }
  button.addEventListener('click', () => open ? close() : openIt());
  button.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openIt(); } });
  back.addEventListener('pointerdown', e => { if (e.target === back) close(); });
  back.querySelector('.pk-x').onclick = () => close();
  list.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) pick(+li.dataset.i); });
  list.addEventListener('pointermove', e => { const li = e.target.closest('li[data-i]'); if (li && +li.dataset.i !== active) setActive(+li.dataset.i, false); });
  box.addEventListener('keydown', e => {
    const k = e.key;
    if (k === 'Escape') { e.preventDefault(); close(); }
    else if (k === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (k === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (k === 'PageDown') { e.preventDefault(); setActive(active + 8); }
    else if (k === 'PageUp') { e.preventDefault(); setActive(active - 8); }
    else if (k === 'Home' && !search) { e.preventDefault(); setActive(0); }
    else if (k === 'End' && !search) { e.preventDefault(); setActive(shown.length - 1); }
    else if (k === 'Enter') { e.preventDefault(); pick(active); }
    else if (k === 'Tab') { e.preventDefault(); focusEl.focus(); }
  });
  if (search) search.addEventListener('input', () => {
    const q = normalize(search.value).trim();
    shown = q ? items.filter(it => normalize(it.key).includes(q)) : items;
    render(); setActive(shown.length ? 0 : -1);
  });
  addEventListener('resize', () => { if (open) place(); });
  addEventListener('keydown', e => { if (open && e.key === 'Escape') close(); });

  return {
    set(v) { value = v; const it = items.find(x => x.value === v); valEl.textContent = it ? (it.btn || it.label) : ''; if (open) render(); },
  };
}
