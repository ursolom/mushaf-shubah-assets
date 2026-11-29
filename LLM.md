# LLM.md: instructions for AI assistants using this repo

Read `README.md` for the file list. This file gives the rules and ready prompts.

## Data in one minute
- Page image: `images/<small|high|xl>/p_<NNN>.webp`, NNN = 001..604. Width 540 / 1000 / 1500. Height varies per page: read `w`,`h` from `manifest.json` -> `tiers.<tier>.pages["<page>"]`.
- `data/ayah_geometry.json` -> `pages["<page>"].ayahs[] = {s, a, segs[[x0,y0,x1,y1]]}`. Fractions (0..1) of the image. `s` surah, `a` ayah. One seg per text line. RTL.
- `data/margin_notes.json` -> `pages["<page>"].notes[] = {word, meaning, rect[x,y,w,h], status}`, `box_notes[] = {text, rect, status}`, `hizb_marker_rects`, `juz`. The notes are NOT in the image; `rect` x can be <0 or >1 (outside the frame). The product name is "هامش المصحف" (the mushaf margin), subtitle "أحكام القراءة".
- `data/surahs.json` (n, name, en, a, r, p, m), `data/juz.json` (juz, first_page, last_page), `data/pages.json` (page -> surah/start/end).
- `data/ayah_timings_deeban.json` -> `{"<surah>": [[start_ms,end_ms], ...]}` per ayah, for one reciter's whole-surah mp3. No audio in the repo.

## Invariants (do not break)
1. Never change, retype, "fix" or generate Quran text or margin-note text. Show `word`/`meaning`/`text` exactly as stored. This repo holds no Quran text except those notes; do not add any.
2. `data/needs_review.json` lists 3 notes (p293 index 0, p303 index 5, p443 index 0) with status `needs_review`. Never display their text as correct; show "needs review" or hide them. Do not guess the pairing.
3. `reads_agree` means two reads of the scan matched. It does not mean proof. Diacritics are `unverified`.
4. Geometry is not hand-verified for every page. The ring count matches the ayah count (status `ok_ring_count_matches*`) on 573 of 604 pages; the others were fixed or marked by hand. Do not claim the geometry is perfect.
5. Do not claim the publisher, edition or riwaya beyond: the scan source item is `archive.org/details/hafs__sho3bah47946965969`, named Shu'bah. The scan licence is not verified; ask the owner before redistributing.
6. Keep the image frame as is. Do not re-colour or crop the images. Do not invent a second (red) frame.
7. Check files with `sha256sum -c SHA256SUMS`.

## Deploy on a static host
1. Copy the repo (or only `images/small`, `manifest.json`, `data/`, `demo/`) to any static host (nginx, Caddy, GitHub Pages, S3, Cloudflare Pages). No server code is needed.
2. Test locally first: `npm install && npm run dev` in the repo root, open `http://localhost:5173/demo/` (the data and images themselves need no build: any static server works).
3. Serve `.webp` as `image/webp` and `.json` as `application/json`. Turn on gzip/brotli for JSON only (webp is already compressed). Set long cache headers for `images/` (files never change, or use the sha256 in the URL).
4. If the page and the files are on different origins, send `Access-Control-Allow-Origin: *` for `data/*.json` and `manifest.json`.
5. Load `small` first; load `high` / `xl` when the user zooms.

## Minimal code: find the tapped ayah
```js
const geo = (await (await fetch('data/ayah_geometry.json')).json()).pages;
function ayahAt(page, fx, fy) { // fx, fy: tap position as fraction of the displayed image
  for (const ay of geo[page].ayahs)
    for (const [x0,y0,x1,y1] of ay.segs)
      if (fx>=x0 && fx<=x1 && fy>=y0 && fy<=y1) return {surah: ay.s, ayah: ay.a};
  return null;
}
```
Draw a highlight with absolutely positioned boxes: `left = x0*100%`, `top = y0*100%`, `width = (x1-x0)*100%`, `height = (y1-y0)*100%` over a wrapper that has the image's aspect ratio (`w/h` from the manifest).

## Ready prompts (copy, then adapt)

**1. Serve it on my own server**
> I have this repo (Quran page images + JSON). Write the config to serve it as static files on my server (nginx or Caddy, I will tell you which): correct MIME types, brotli for JSON, long cache for `images/`, CORS for `data/`. Add a check script that runs `sha256sum -c SHA256SUMS` and requests 5 random image URLs. Do not change any file in the repo.

**2. Build a reader**
> Using only `images/`, `manifest.json` and `data/ayah_geometry.json`, build a single-page web reader in plain HTML/JS (no framework, no build). RTL, swipe or arrow keys between pages, jump by surah and juz, `small` tier by default and `high` on zoom, tap an ayah to highlight it with boxes from the geometry. Use the width/height from the manifest to avoid layout shift. Do not type or generate any Quran text.

**3. Use the margin notes (هامش المصحف)**
> Read `data/margin_notes.json`. For the current page show a panel named "هامش المصحف" with each note's `word` and `meaning` exactly as stored, and the `box_notes` `text`. Tapping a note highlights its `rect` (it can lie outside the image: allow x<0 or x>1 by drawing the panel from the page container, not the image). Skip every note whose status is `needs_review` (see `data/needs_review.json`) or show it only as "needs review". Never edit or reword a note.

**4. Tap to play with my own audio**
> I have one mp3 per surah at `https://my.server/audio/<NNN>.mp3` and per-ayah start/end times in milliseconds in the same shape as `data/ayah_timings_deeban.json` (`{"<surah>": [[start_ms,end_ms], ...]}`, index = ayah-1). On tap of an ayah (use `data/ayah_geometry.json`), set `audio.currentTime = start/1000`, play, and pause when `currentTime >= end/1000`. Handle seeking on a server that supports range requests. Do not use or ship the reciter timings in this repo with a different recording.
