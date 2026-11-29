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
  // A tap selects, a drag does not. Embla 9 has no clickAllowed(), so measure the pointer travel ourselves.
  // 10px matches Embla's own drag threshold; finger jitter below that stays a tap.
  let down = null;
  viewport.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: e.timeStamp }; }, true);
  viewport.addEventListener('click', e => {
    const b = boxOf(e); if (!b) return;
    const moved = down ? Math.hypot(e.clientX - down.x, e.clientY - down.y) : 0;
    if (moved <= 10) onSelectAyah(b.dataset.k);
  });

  // Arrow keys follow the book: Left = next page.
  addEventListener('keydown', e => {
    if (/^(INPUT|BUTTON|TEXTAREA|A)$/.test(document.activeElement.tagName) || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') embla.scrollNext(); else if (e.key === 'ArrowRight') embla.scrollPrev();
  });

  return { go: (page, jump = true) => { if (embla.selectedScrollSnap() !== page - 1) embla.scrollTo(page - 1, jump); } };
}
