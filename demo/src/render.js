// Page slides: one slide per page, filled lazily (the current page and its neighbours only).
// Layout rule: ayah boxes are children of .stage, and .stage holds ONLY the page image (same box, same aspect),
// so a box's percentage coordinates are always fractions of the rendered image, at any width or tier.
import { data, state } from './state.js';
import { imageUrl } from './data.js';
import { joinSegs } from './geometry.js';

const PAGES = 604, KEEP = 1;
const boxes = () => document.querySelectorAll('.hl');
const slides = [];

export function buildSlides(container) {
  for (let p = 1; p <= PAGES; p++) {
    const el = document.createElement('div');
    el.className = 'slide'; el.dataset.page = p;
    const stage = document.createElement('div'); stage.className = 'stage';
    const { w, h } = data.sizes[p]; stage.style.aspectRatio = `${w} / ${h}`; // reserves the exact height before the image loads
    el.appendChild(stage); container.appendChild(el); slides.push(el);
  }
}

function fillSlide(el) {
  const page = +el.dataset.page, geo = data.geo[page];
  const stage = el.firstChild; stage.replaceChildren();
  const img = document.createElement('img'); img.alt = `page ${page}`; img.decoding = 'async'; img.src = imageUrl(state.tier, page);
  stage.appendChild(img);
  if (geo) for (const ayah of geo.ayahs) for (const { rect: [x0, y0, x1, y1], joinedPrev, joinedNext } of joinSegs(ayah.segs)) {
    const d = document.createElement('div');
    d.className = 'hl' + (joinedPrev ? ' jp' : '') + (joinedNext ? ' jn' : '');
    Object.assign(d.dataset, { k: ayah.s + ':' + ayah.a, s: ayah.s, a: ayah.a });
    d.title = d.dataset.k;
    Object.assign(d.style, { left: x0 * 100 + '%', top: y0 * 100 + '%', width: (x1 - x0) * 100 + '%', height: (y1 - y0) * 100 + '%' });
    stage.appendChild(d);
  }
  el.dataset.filled = state.tier;
}

/** Fill pages page-KEEP..page+KEEP (again if the tier changed), empty the rest. */
export function syncSlides(page) {
  slides.forEach((el, i) => {
    const near = Math.abs(i + 1 - page) <= KEEP;
    if (near && el.dataset.filled !== state.tier) fillSlide(el);
    else if (!near && el.dataset.filled) { el.firstChild.replaceChildren(); delete el.dataset.filled; }
  });
  paint();
}

/** Selected ayah: every box with the same key gets .on. */
export function paint() { boxes().forEach(e => e.classList.toggle('on', e.dataset.k === state.sel)); }

/** Hover (mouse): every box of the same ayah gets .hv, not only the one under the pointer. */
export function hover(key) { boxes().forEach(e => e.classList.toggle('hv', e.dataset.k === key)); }
