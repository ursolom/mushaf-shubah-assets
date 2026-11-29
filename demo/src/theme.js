import { getPref, setPref } from './prefs.js';

const root = document.documentElement;

/** Priority: URL hash (#d=1) > saved choice > system preference. */
export function initTheme(hash, button) {
  const saved = getPref('dark', null);
  const dark = hash.has('d') ? hash.get('d') === '1' : saved ?? matchMedia('(prefers-color-scheme: dark)').matches;
  root.classList.toggle('dark', dark);
  button.onclick = () => setPref('dark', root.classList.toggle('dark'));
}
