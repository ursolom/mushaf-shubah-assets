# mushaf-shubah-assets: صور مصحف شعبة + حدود الآيات (JSON) | Quran page images with ayah boundaries (Shu'bah)

**AR:** صور صفحات المصحف (٦٠٤ صفحة) برواية شعبة عن عاصم، بثلاث جودات (small / high / xl)، مع ملف JSON لحدود كل آية على الصفحة (٦٢٣٦ آية)،
وملف هامش المصحف (الكلمات ومعانيها وأحكام القراءة المكتوبة على جانب الصفحة)، وبيانات الأجزاء والسور، وملف تحقق sha256، وصفحة تجريبية بسيطة.

**EN:** 604 Quran page images (Shu'bah 'an 'Asim, as named by the scan source) in three sizes, with a JSON file that gives the rectangles of every ayah on its page
(6236 ayahs), the printed margin notes (هامش المصحف: word + meaning), juz and surah data, a sha256 manifest and a small Vite demo. The data and images are plain static files; only the demo needs `npm`.

**Live demo | العرض المباشر:** https://mushaf-shubah-assets.vercel.app/demo/

> Licence: the publishing rights of the scan are not verified here. Check them before you reuse or redistribute the images.

Keywords: مصحف شعبة، رواية شعبة عن عاصم، صور المصحف برواية شعبة، json الآيات، حدود الآيات، إحداثيات الآيات، هامش المصحف، معاني الكلمات،
أجزاء القرآن، quran page images, mushaf images, shu'bah, shuba, riwayat shu'bah 'an 'asim, ayah coordinates, ayah boundaries json, verse highlight, quran reader assets.

## Preview | معاينة

<p align="center"><img src="docs/hero.webp" alt="Demo of mushaf-shubah-assets, light and dark themes, page 44 with ayah 2:260 highlighted" width="100%"></p>

**EN:** Real screenshots of the included Vite demo (page 44, ayah 2:260 highlighted as one joined block, floating player at the bottom). The margin notes (هامش المصحف) sit beside the page and can be hidden with the book icon in the header.
**AR:** لقطات حقيقية من صفحة العرض (Vite) (صفحة ٤٤، الآية ٢:٢٦٠ مظلّلة ككتلة واحدة متصلة) بالوضعين الفاتح والداكن، ومشغّل الصوت في الأسفل. ملاحظات الهامش تظهر بجانب الصفحة ويمكن إخفاؤها بأيقونة الكتاب في الشريط العلوي.

### Ayah geometry | حدود الآيات

<p align="center"><img src="docs/geo.webp" alt="Page 44 with every ayah rectangle drawn from ayah_geometry.json" width="100%"></p>

**EN:** The boxes are drawn from `data/ayah_geometry.json`, nothing else. Coordinates are fractions of the image, so they match every tier and screen size.
**AR:** المستطيلات مرسومة من ملف `data/ayah_geometry.json` فقط. الإحداثيات نسب من الصورة فتناسب كل الجودات والشاشات.

### Three sizes | ثلاث جودات

<p align="center"><img src="docs/tiers.webp" alt="Same region of page 44 in small, high and xl" width="100%"></p>

**EN:** Same region of page 44 from `small`, `high` and `xl`. Start with `small`, load `high` or `xl` when the reader zooms.
**AR:** نفس الجزء من صفحة ٤٤ بالجودات `small` و`high` و`xl`. ابدأ بـ `small` وحمّل الأعلى عند التكبير.

### Mobile and margin notes | الجوال وهامش المصحف

<p align="center"><img src="docs/mobile.webp" alt="Mobile demo, light and dark, with the margin notes panel and the surah picker" width="85%"></p>

**EN:** On a narrow screen the page fills the width; the surah/juz pickers open as bottom sheets and the margin notes sit below the page (hide them with the book icon).
**AR:** على الجوال تملأ الصفحة العرض، وتُفتح قوائم اختيار السورة والجزء كلوحات سفلية، وهامش المصحف يظهر تحت الصفحة (يمكن إخفاؤه بأيقونة الكتاب).

### How a tap becomes a highlighted ayah | كيف تتحول اللمسة إلى آية مظللة

**EN:** Three steps, drawn with real data from page 44. **AR:** ثلاث خطوات برسم حقيقي من بيانات صفحة ٤٤.

<p align="center"><img src="docs/step1_tap.webp" alt="Step 1 to 3: tap as fractions, test each seg, read surah and ayah" width="100%"></p>

1. **EN:** Turn the tap into fractions of the image. **AR:** حوّل اللمسة إلى نسبة من الصورة.
2. **EN:** Find the seg of the page that contains the point (`x0 <= x <= x1 && y0 <= y <= y1`). **AR:** ابحث عن المستطيل الذي يحوي النقطة.
3. **EN:** That seg carries `s` and `a`; draw every seg of that ayah. **AR:** المستطيل يحمل رقم السورة والآية، فظلّل كل مستطيلات الآية.

<p align="center"><img src="docs/step2_segs.webp" alt="An ayah on several lines is several rectangles" width="100%"></p>

**EN:** An ayah on several lines is stored as one rectangle per line. **AR:** الآية على عدة أسطر تُخزَّن كمستطيل لكل سطر.

<p align="center"><img src="docs/step3_audio.webp" alt="From surah and ayah to the start and end time of the audio clip" width="100%"></p>

**EN:** Optional audio: `data/ayah_timings_deeban.json` gives start and end in ms for each ayah (audio is not in this repo). **AR:** اختياري: ملف التوقيت يعطي بداية ونهاية كل آية بالمللي ثانية (الصوت غير مضمّن).

## What you can build with it | ماذا تبني بها

- **EN:** A page reader: swipe between 604 pages, jump by page, surah or juz (`data/pages.json`, `surahs.json`, `juz.json`).
- **EN:** Tap or hover to highlight an ayah (`ayah_geometry.json`), light and dark theme (the demo shows both).
- **EN:** Show the printed margin notes beside the page (`margin_notes.json`). 3 notes are listed in `needs_review.json` and must not be shown as text.
- **EN:** Play an ayah from your own audio: you only need start and end times per ayah (`ayah_timings_deeban.json` is one example, audio not included).
- **EN:** Feed the data to an AI assistant: `LLM.md` has the rules and ready prompts.
- **AR:** قارئ صفحات: تنقّل بين ٦٠٤ صفحة بالسحب أو بالصفحة أو السورة أو الجزء.
- **AR:** تظليل الآية بالنقر أو التمرير، ووضع فاتح وداكن (كما في صفحة العرض).
- **AR:** عرض ملاحظات هامش المصحف بجانب الصفحة، مع إبقاء الملاحظات الثلاث في `needs_review.json` خارج العرض النصي.
- **AR:** تشغيل الآية بصوتك أنت: يكفي وقت البداية والنهاية لكل آية (الصوت غير مضمّن).
- **AR:** تغذية مساعد ذكاء اصطناعي بالبيانات: `LLM.md` فيه القواعد وأوامر جاهزة.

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
demo/                                   Vite demo (index.html + src/ modules + styles/)
test/, scripts/check-layout.mjs         vitest unit tests; headless-Chrome layout check
package.json, vite.config.js, vercel.json   demo build and deploy config
docs/*.webp                             screenshots used in this README (not part of the data)
LLM.md                                  instructions and ready prompts for an AI assistant
```

The images are the frame of the printed page only (the outer border box). The header band and the side margin notes are not inside the image; the notes are in `margin_notes.json`.
All pages of one tier have the same width. The height can differ a little per page: read `w` and `h` in `manifest.json`.
Image path rule: `images/<tier>/p_<NNN>.webp` with the page number padded to 3 digits.

## Use

The data and images are static files: copy them anywhere, or read them over http. To run the demo:

```
npm install
npm run dev        # http://localhost:5173/demo/ (reads data/ and images/ straight from the repo)
npm run build      # writes dist/ (see below)
npm run preview    # serves dist/
npm test           # vitest: geometry and lookup logic
npm run check:layout   # after a build: headless Chrome resizes/rotates/swipes and checks every ayah box sits on the rendered page image
```
Needs Node 20.19 or newer. URL hash options: `#p=44&t=high&a=2:260` (page, tier, ayah `surah:ayah`), `#d=1` for dark.
The demo: pages are slides in a swipe carousel (Embla, RTL like a mushaf; only the current page and its neighbours are loaded), hover or tap marks the whole ayah as one joined block,
margin notes, jump by page, surah (searchable) or juz with custom pickers (no native select), a tier switch, and a floating player for one reciter (streamed from a third-party server, see below).
Dark and light themes. A GitHub link sits in the header.

**Build output.** `dist/` holds the demo, `data/`, `manifest.json` and `images/small` only: about 615 files, 47 MB. The `high` and `xl` tiers (about 300 MB) are not copied;
the built demo loads them from `raw.githubusercontent.com`. To ship every tier inside `dist/`, run `ALL_IMAGES=1 npm run build`.

**Deploy on Vercel.** Framework Preset `Vite`, Build Command `npm run build`, Output Directory `dist`, Install Command `npm ci` (all set in `vercel.json`). `/` redirects to `/demo/`.

**Demo layout.**
```
demo/index.html        markup
demo/src/main.js       start-up and the single show(page, ayah) entry point
demo/src/state.js      shared state and loaded data
demo/src/data.js       fetch JSON, image URLs per tier
demo/src/geometry.js   pure logic: join line boxes, find ayah page, reading order (tested)
demo/src/text.js       Arabic digits and search normalisation (tested)
demo/src/render.js     lazy page slides, ayah boxes (children of the image's own .stage), selected and hover state
demo/src/slider.js     Embla carousel, hover and tap on the boxes, arrow keys
demo/src/picker.js     custom popover / bottom-sheet picker (keyboard accessible)
demo/src/controls.js   surah, juz and tier controls
demo/src/player.js     floating audio footer      demo/src/audio.js  clip playback
demo/src/notes.js      margin notes panel         demo/src/theme.js  light and dark
demo/src/prefs.js      saved choices (theme, tier, notes, continue-play)
demo/src/styles/       tokens.css (design tokens) + one file per component
```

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
