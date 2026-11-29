const root = document.documentElement;

export function initTheme(hash, button) {
  const wantDark = hash.get('d') === '1' || (!hash.has('d') && matchMedia('(prefers-color-scheme: dark)').matches);
  root.classList.toggle('dark', wantDark);
  button.onclick = () => root.classList.toggle('dark');
}
