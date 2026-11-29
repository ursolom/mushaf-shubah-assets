// Layout regression check (needs `npm run build` first and a Chrome/Chromium: set CHROME=/path if not `google-chrome`).
// For several pages, widths, rotations and tiers it asserts that every ayah box is positioned as a fraction of the
// RENDERED page image, i.e. the image fills its .stage and each .hl sits at its stored percentage of that same box.
// Set SHOTS=/some/dir to also save a screenshot per step.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const DIST = path.resolve('dist'), SHOTS = process.env.SHOTS;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  const f = path.join(DIST, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(DIST) || !fs.existsSync(f)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f));
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/demo/index.html`;

const port = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn(process.env.CHROME || 'google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tabs; for (let i = 0; i < 40; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (tabs.length) break; } catch {} await sleep(250); }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => { ws.onopen = r; });
let id = 0; const pending = {};
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pending[d.id]) pending[d.id](d); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async expr => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.result.value;
const viewport = (w, h, mobile) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });

// Runs in the page. Returns a list of problems (empty = ok).
const probe = `(() => {
  const errs = [], near = (a, b) => Math.abs(a - b) <= 0.75;
  const cur = document.querySelector('.slide[data-page="' + document.getElementById('page').value + '"] .stage');
  if (!cur) return ['current page slide missing'];
  const cr = cur.getBoundingClientRect(), sr = document.getElementById('slider').getBoundingClientRect();
  if (Math.abs((cr.left + cr.width / 2) - (sr.left + sr.width / 2)) > 6) errs.push('current page not centred in its slider: ' + Math.round(cr.left + cr.width / 2) + ' vs ' + Math.round(sr.left + sr.width / 2));
  if (sr.right > innerWidth + 1 || sr.left < -1) errs.push('slider wider than the viewport');
  let boxes = 0;
  for (const slide of document.querySelectorAll('.slide[data-filled]')) {
    const stage = slide.firstChild, img = stage.querySelector('img'), s = stage.getBoundingClientRect(), i = img.getBoundingClientRect();
    if (![s.left - i.left, s.top - i.top, s.width - i.width, s.height - i.height].every(v => near(v, 0))) errs.push('image does not fill stage on page ' + slide.dataset.page);
    for (const b of stage.querySelectorAll('.hl')) {
      boxes++;
      const r = b.getBoundingClientRect(), st = b.style, p = v => parseFloat(v) / 100;
      const want = [s.left + p(st.left) * s.width, s.top + p(st.top) * s.height, p(st.width) * s.width, p(st.height) * s.height];
      if (![r.left - want[0], r.top - want[1], r.width - want[2], r.height - want[3]].every(v => near(v, 0))) errs.push('box ' + b.dataset.k + ' off its image frame on page ' + slide.dataset.page);
    }
  }
  if (!boxes) errs.push('no boxes rendered');
  return errs;
})()`;

let failed = 0, n = 0;
async function step(label) {
  await sleep(450);
  const errs = await evaluate(probe); n++;
  if (errs.length) { failed++; console.log('FAIL', label, errs.slice(0, 3).join(' | ')); } else console.log('ok  ', label);
  if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(path.join(SHOTS, `${String(n).padStart(2, '0')}_${label.replace(/\W+/g, '_')}.png`), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64')); }
}
async function load(hash, w, h, mobile = false) {
  const want = new URLSearchParams(hash.slice(1)).get('p');
  await viewport(w, h, mobile);
  await send('Page.navigate', { url: 'about:blank' }); // a hash-only change would not reload the app
  await send('Page.navigate', { url: base + hash }); await sleep(1500);
  const got = await evaluate('document.getElementById("page").value');
  if (got !== want) { console.log(`FAIL load ${hash}: showing page ${got}`); failed++; }
}

for (const [page, key] of [[1, '1:7'], [2, '2:10'], [44, '2:262'], [45, '2:265']]) {
  for (const dark of [0, 1]) {
    await load(`#p=${page}&a=${key}&d=${dark}`, 1400, 900);
    for (const w of [1400, 1000, 700, 400, 700, 1400]) { await viewport(w, 900, false); await step(`p${page} ${dark ? 'dark' : 'light'} desktop ${w}`); }
  }
}
// phone rotation and swipe after resize
await load('#p=1&a=1:7&d=1', 390, 844, true);
await step('p1 mobile 390x844');
await viewport(844, 390, true); await step('p1 mobile rotated 844x390');
// compact player: slim row (<= 72 px tall, no page pill), and folding leaves only the play button
const pbox = () => evaluate('(() => { const r = document.querySelector(".player__card").getBoundingClientRect(); return JSON.stringify([r.width, r.height, r.bottom <= innerHeight, getComputedStyle(document.getElementById("page-pill")).display]); })()').then(JSON.parse);
let [pw, ph, inView, pill] = await pbox();
if (ph > 72 || !inView || pill !== 'none') { failed++; console.log('FAIL compact player', { ph, inView, pill }); } else console.log('ok   compact player is one slim row', Math.round(ph) + 'px');
await evaluate('document.getElementById("p-fold").click()'); await sleep(200);
const [fw] = await pbox();
if (!(fw < pw / 2)) { failed++; console.log('FAIL fold did not shrink the player', fw, pw); } else console.log('ok   folded player is small', Math.round(fw) + 'px');
if (SHOTS) fs.writeFileSync(path.join(SHOTS, 'compact_folded.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'));
await evaluate('document.getElementById("p-fold").click()'); await sleep(200);
if (SHOTS) fs.writeFileSync(path.join(SHOTS, 'compact_open.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'));
await viewport(390, 844, true); await step('p1 mobile back 390x844');
const touch = (type, x, y) => send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
await send('Emulation.setTouchEmulationEnabled', { enabled: true });
await touch('touchStart', 100, 400); for (let i = 1; i <= 8; i++) { await touch('touchMove', 100 + 25 * i, 400); await sleep(16); } await touch('touchEnd', 0, 0);
await sleep(900);
const page = await evaluate('document.getElementById("page").value');
if (page !== '2') { failed++; console.log('FAIL swipe did not reach page 2, got', page); } else console.log('ok   swipe to page 2');
await step('p2 after swipe');
await viewport(500, 844, true); await step('p2 after swipe and resize 500');
// tier switch
await evaluate('document.querySelector("#tier [data-v=high]").click()'); await step('p2 tier high');
await evaluate('document.querySelector("#tier [data-v=small]").click()'); await step('p2 tier small');

// tap vs swipe on an ayah: a tap (with finger jitter up to 8 px) selects, a real swipe turns the page and selects nothing
await viewport(390, 844, true);
const tapTarget = () => evaluate(`(() => { const b = [...document.querySelectorAll('.hl')].find(e => { const r = e.getBoundingClientRect(); return r.top > 200 && r.bottom < innerHeight - 200 && r.width > 80 && r.left > 0 && r.right < innerWidth && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === e; }); const r = b.getBoundingClientRect(); return JSON.stringify([r.x + r.width / 2, r.y + r.height / 2, b.dataset.k]); })()`).then(JSON.parse);
const selected = () => evaluate('document.querySelector(".hl.on")?.dataset.k || ""');
await send('Page.navigate', { url: base + '#p=44&d=0&t=small' }); await sleep(1500);
for (const jitter of [0, 4, 8]) {
  await send('Page.reload'); await sleep(1500);
  const [tx, ty, k] = await tapTarget();
  await touch('touchStart', tx, ty); if (jitter) { await touch('touchMove', tx + jitter / 2, ty + 1); await touch('touchMove', tx + jitter, ty - 1); } await sleep(60); await touch('touchEnd', 0, 0); await sleep(400);
  const got = await selected();
  if (got !== k) { failed++; console.log('FAIL tap with', jitter, 'px jitter selected', JSON.stringify(got), 'wanted', k); } else console.log('ok   tap with', jitter, 'px jitter selects', k);
}
await send('Page.reload'); await sleep(1500);
{ const [tx, ty] = await tapTarget(); await touch('touchStart', tx + 60, ty); for (let i = 1; i <= 8; i++) { await touch('touchMove', tx + 60 - 18 * i, ty); await sleep(16); } await touch('touchEnd', 0, 0); await sleep(900);
  const pg = await evaluate('document.getElementById("page").value'), sel = await selected();
  if (pg === '44' || sel) { failed++; console.log('FAIL swipe over an ayah: page', pg, 'selected', JSON.stringify(sel)); } else console.log('ok   swipe over an ayah turns the page, selects nothing'); }

console.log(failed ? `${failed} of ${n} checks FAILED` : `all ${n} checks passed`);
chrome.kill(); server.close(); process.exit(failed ? 1 : 0);
