// Pages as slides in an Embla carousel (RTL: swiping right-to-left turns to the next page, like a mushaf).
import EmblaCarousel from 'embla-carousel';
import { hover } from './render.js';

export function createSlider(viewport, { startPage, onPage, onSelectAyah }) {
  const embla = EmblaCarousel(viewport, { direction: 'rtl', startIndex: startPage - 1, duration: 22, containScroll: false });
  embla.on('select', () => onPage(embla.selectedScrollSnap() + 1));

  const boxOf = e => e.target.closest?.('.hl');
  viewport.addEventListener('pointerover', e => { const b = boxOf(e); if (b && e.pointerType === 'mouse') hover(b.dataset.k); });
  viewport.addEventListener('pointerout', e => {
    const b = boxOf(e);
    if (b && e.pointerType === 'mouse' && e.relatedTarget?.dataset?.k !== b.dataset.k) hover(null);
  });
  viewport.addEventListener('pointerleave', () => hover(null));
  viewport.addEventListener('click', e => { const b = boxOf(e); if (b && embla.clickAllowed()) onSelectAyah(b.dataset.k); });

  // Arrow keys follow the book: Left = next page.
  addEventListener('keydown', e => {
    if (/^(INPUT|BUTTON|TEXTAREA|A)$/.test(document.activeElement.tagName) || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') embla.scrollNext(); else if (e.key === 'ArrowRight') embla.scrollPrev();
  });

  return { go: (page, jump = true) => { if (embla.selectedScrollSnap() !== page - 1) embla.scrollTo(page - 1, jump); } };
}
