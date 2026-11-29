# mushaf-shubah-assets: صور مصحف شعبة + حدود الآيات (JSON) | Quran page images with ayah boundaries (Shu'bah)

**AR:** صور صفحات المصحف (٦٠٤ صفحة) برواية شعبة عن عاصم، بثلاث جودات (small / high / xl)، مع ملف JSON لحدود كل آية على الصفحة (٦٢٣٦ آية)،
وملف هامش المصحف (الكلمات ومعانيها وأحكام القراءة المكتوبة على جانب الصفحة)، وبيانات الأجزاء والسور، وملف تحقق sha256، وصفحة تجريبية بسيطة.

**EN:** 604 Quran page images (Shu'bah 'an 'Asim, as named by the scan source) in three sizes, with a JSON file that gives the rectangles of every ayah on its page
(6236 ayahs), the printed margin notes (هامش المصحف: word + meaning), juz and surah data, a sha256 manifest and a one-file demo. Static files only, no build step.

> Licence: the publishing rights of the scan are not verified here. Check them before you reuse or redistribute the images.

Keywords: مصحف شعبة، رواية شعبة عن عاصم، صور المصحف برواية شعبة، json الآيات، حدود الآيات، إحداثيات الآيات، هامش المصحف، معاني الكلمات،
أجزاء القرآن، quran page images, mushaf images, shu'bah, shuba, riwayat shu'bah 'an 'asim, ayah coordinates, ayah boundaries json, verse highlight, quran reader assets.

## What is in the repo

```
images/small/p_001.webp .. p_604.webp   540 px wide,  about 48 MB for all 604
images/high/p_NNN.webp                  1000 px wide, about 110 MB
images/xl/p_NNN.webp                    1500 px wide, about 205 MB
data/ayah_geometry.json                 ayah rectangles per page (the main data file)
data/margin_notes.json                  margin notes (word + meaning) and the juz of each page
data/needs_review.json                  the 3 margin notes that are not shown as text
data/pages.json                         page -> ayah range on that page
data/surahs.json                        surah list with first page
data/juz.json                           juz -> first and last page
data/ayah_timings_deeban.json           optional: ayah start/end in ms for one reciter (audio is NOT in this repo)
manifest.json                           per tier: bytes, sha256, width, height of every image
SHA256SUMS                              sha256 of every file in the repo
demo/index.html                         one-file demo, plain JS
LLM.md                                  instructions and ready prompts for an AI assistant
```

The images are the frame of the printed page only (the outer border box). The header band and the side margin notes are not inside the image; the notes are in `margin_notes.json`.
All pages of one tier have the same width. The height can differ a little per page: read `w` and `h` in `manifest.json`.
Image path rule: `images/<tier>/p_<NNN>.webp` with the page number padded to 3 digits.

## Use

Serve the folder over http (browsers block `fetch` from `file://`). Any static host works:

```
python3 -m http.server 8000
```
Open `http://localhost:8000/demo/index.html`. URL hash options: `#p=44&t=high&a=2:260` (page, tier, ayah `surah:ayah`), `#d=1` for dark.
The demo: shows a page at a tier, swipes between pages, shows an ayah box on hover or tap, lists the margin notes, jumps by page, surah or juz,
and plays the tapped ayah with one reciter (streamed from a third-party server, see below).

Check the files: `sha256sum -c SHA256SUMS` (all lines must say OK).

## Ayah geometry: `data/ayah_geometry.json`

```
{"schema": "...", "pages": {"44": {
   "lines":        [[y0,y1], ...],            one band per text line, fractions of the image height
   "text_x":       [x0,x1],                   left and right edge of the text block
   "banner_lines": [0, 4],                    indexes of lines that are a surah banner or bismillah (no ayah on them)
   "rings":        [[x, line_index], ...],    where the ayah-end rings were found
   "status":       "ok_ring_count_matches",
   "ayahs": [{"s": 2, "a": 260, "segs": [[x0,y0,x1,y1], ...]}]
}}}
```
- Every rectangle is `[x0, y0, x1, y1]` (left, top, right, bottom) as a fraction (0..1) of the image, so it works at every tier and every screen size.
- `s` is the surah number, `a` the ayah number. An ayah has one seg per text line it touches. Text is right to left, so the segs of one ayah run right to left.
- In this edition every page ends on an ayah end, so each of the 6236 ayahs appears on exactly one page. Checked: 6236 entries, 6236 distinct (surah, ayah) pairs, all numbers valid.
- A rectangle follows the ink with a small padding. All rects of one line share the same top and bottom, and rects do not overlap.

How to find the ayah under a tap: take `x, y` as a fraction of the displayed image, then test each `seg` of the page (`x0 <= x <= x1 && y0 <= y <= y1`).

**Status values** (what was checked): `ok_ring_count_matches` (571 pages) and `ok_ring_count_matches_by_eye` (2): the number of ayah-end rings found on the page equals the number of ayahs that end there.
`ok_topn_gap` (21), `ok_rings_added_by_eye` (8), `ok_hand_marked` (2): a few rings or line splits were fixed or marked by hand.
The rings were counted by a program. The rectangles are tight to the ink on every page, but only a sample of pages was checked by eye. Do not call the geometry hand-verified.

## Margin notes: `data/margin_notes.json` (هامش المصحف)

```
{"schema": "...", "pages": {"8": {"juz": 1,
   "notes":     [{"cluster": "8.0", "word": "...", "meaning": "...", "rect": [x,y,w,h],
                  "status": "reads_agree", "diacritics": "unverified"}],
   "box_notes": [{"cluster": "293.0", "text": "...", "rect": [x,y,w,h], "status": "reads_agree", "review": []}],
   "hizb_marker_rects": [[x,y,w,h]]}}}
```
- 604 pages, 341 of them have notes: 600 word + meaning notes (597 `reads_agree`, 3 `needs_review`) and 5 `box_notes` (a whole note in a box, one `text`, no word/meaning split).
- `rect` is `[x, y, w, h]` as fractions of the page image. The notes sit outside the frame, so x can be below 0 or above 1. The image does not contain them.
- `reads_agree` = the text was read twice from the full-size scan (both reads by the same reader) and the two reads matched. It was read, never generated, and it is not proof of correctness.
- `diacritics: "unverified"`: the letters and meaning are read from the scan, the small marks are not independently verified.
- `needs_review` (3 notes, listed in `data/needs_review.json`: p293 `عِوَجًا`, p303 `رَدْمًا`, p443 `مَرْقَدِنَا`): the meaning is printed under a neighbouring word, so the pairing needs a human. Show these 3 only as "needs review", never as text.
- `juz` on every page is the juz written in the page header.

## Juz and surah data

- `data/juz.json`: `{"juz": [{"juz": 1, "first_page": 1, "last_page": 21}, ...]}`, 30 entries. A juz can start in the middle of its first page; the ayah where it starts is not in the file.
- `data/surahs.json`: `[{"n": 18, "name": "الكهف", "en": "Al-Kahf", "a": 110, "r": 69, "p": 293, "m": 1}, ...]`. `n` number, `a` ayah count, `p` first page, `r` revelation order, `m` 1 = Makki, 0 = Madani.
- `data/pages.json`: a list; item `i` is page `i+1`: `[{"surah": 2, "start": 260, "end": 264}]` (one entry per surah that has ayahs on the page).

## Tiers and manifest

| tier | width | webp quality | total |
|---|---|---|---|
| small | 540 | 60 | about 48 MB |
| high | 1000 | 70 | about 110 MB |
| xl | 1500 | 78 | about 205 MB |

`manifest.json` -> `tiers.<tier>.pages["44"] = {"bytes", "sha256", "w", "h"}` and `tiers.<tier>.total_bytes`. The frame of the printed page is drawn in a green that was baked into the image; there is no second red version.
Use `small` as the default and load `high` or `xl` on demand.

## Audio (optional, not included)

`data/ayah_timings_deeban.json` is `{"<surah>": [[start_ms, end_ms], ...]}`: where each ayah starts and ends in the whole-surah recording of one reciter
(Ahmad Deeban, Shu'bah recitation; timings from Quranpedia recitation 329). The demo streams `https://cdn.mp3quran.net/audio/ahmad-deeban/r2/<NNN>.mp3` and plays the clip.
No audio is stored here and the audio terms of that server are not verified. You can use your own audio: you only need start/end times per ayah.

## Source

Scan: archive.org item `hafs__sho3bah47946965969` (its identifier names Shu'bah). Scan page = printed page + 3. Publisher and edition details are not verified in this repo.
How the images were cut, flattened and recoloured is a script pipeline, described in the project this was extracted from; this repo holds only the results.

## For AI assistants

Read `LLM.md` first.
Image notes: on 12 odd pages (157, 159, 179, 219, 251, 365, 377, 389, 421, 441, 443, 447) the brown scan shadow left of the outer frame line was painted with paper. Nothing inside the frame was changed. Other pages keep the scan's own edge shading.
