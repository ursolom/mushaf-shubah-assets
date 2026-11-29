// Header controls: tier segmented control, surah and juz pickers. No native <select>.
import { data, state } from './state.js';
import { createPicker } from './picker.js';
import { containing } from './geometry.js';
import { AR } from './text.js';

const $ = id => document.getElementById(id);
const TIERS = ['small', 'high', 'xl'];

export function initControls({ goToPage, setTier }) {
  const surah = createPicker({
    button: $('surah'), title: 'السورة', searchable: true, placeholder: 'ابحث عن سورة…',
    items: data.surahs.map(s => ({ value: s.n, label: `${AR(s.n)}. ${s.name}`, btn: `${s.n}. ${s.name}`, sub: s.en, key: `${s.n} ${s.name} ${s.en}`, page: s.p })),
    onPick: n => goToPage(data.surahs.find(s => s.n === n).p),
  });
  const juz = createPicker({
    button: $('juz'), title: 'الجزء',
    items: data.juz.map(j => ({ value: j.juz, label: `جزء ${AR(j.juz)}`, key: String(j.juz) })),
    onPick: n => goToPage(data.juz.find(j => j.juz === n).first_page),
  });

  const tier = $('tier'), radios = [...tier.querySelectorAll('[role=radio]')];
  const showTier = () => radios.forEach(b => { const on = b.dataset.v === state.tier; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  radios.forEach(b => { b.onclick = () => setTier(b.dataset.v); });
  tier.addEventListener('keydown', e => {
    const step = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1 }[e.key]; // dir="ltr": Left = next
    if (!step) return; e.preventDefault();
    const next = TIERS[(TIERS.indexOf(state.tier) + step + TIERS.length) % TIERS.length];
    setTier(next); radios.find(b => b.dataset.v === next).focus();
  });

  return function sync() {
    const s = containing(data.surahs, x => x.p, state.page), j = containing(data.juz, x => x.first_page, state.page);
    surah.set(s ? s.n : null); juz.set(j ? j.juz : null); showTier();
  };
}
