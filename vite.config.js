// Vite config for the demo. The repo root is the Vite root, so in `npm run dev` the demo reads
// ../data and ../images straight from the repo (no copying).
// `npm run build` writes dist/ with the demo + data/ + manifest.json + images/small only (about 50 MB).
// The high and xl tiers (~300 MB) are NOT copied: the built demo loads them from raw.githubusercontent.com.
// To ship every tier inside dist, build with ALL_IMAGES=1.
import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

const ALL = process.env.ALL_IMAGES === '1';

const copyAssets = {
  name: 'copy-assets',
  apply: 'build',
  closeBundle() {
    const out = path.resolve('dist');
    fs.cpSync('data', path.join(out, 'data'), { recursive: true });
    fs.copyFileSync('manifest.json', path.join(out, 'manifest.json'));
    const tiers = ALL ? ['small', 'high', 'xl'] : ['small'];
    for (const t of tiers) fs.cpSync(path.join('images', t), path.join(out, 'images', t), { recursive: true });
    let n = 0, bytes = 0;
    (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { n++; bytes += fs.statSync(p).size; } } })(out);
    console.log(`dist: ${n} files, ${(bytes / 1048576).toFixed(1)} MB (tiers: ${tiers.join(', ')})`);
  },
};

export default defineConfig({
  base: './',
  publicDir: false,
  define: { __ALL_IMAGES__: JSON.stringify(ALL) },
  plugins: [copyAssets],
  server: { open: '/demo/', watch: { ignored: ['**/images/**', '**/node_modules/**', '**/dist/**'] } },
  build: { outDir: 'dist', emptyOutDir: true, rollupOptions: { input: 'demo/index.html' } },
});
