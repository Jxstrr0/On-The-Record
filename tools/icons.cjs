// Makes the app icons from art/icon/icon.svg (rounded tile) and
// art/icon/icon-full.svg (full square), both written by art/icon/make.py.
//   python3 art/icon/make.py && node tools/icons.cjs
// Needs Playwright (installed in the Claude cloud workspace, not a project
// dependency), like tools/shots.cjs. Writes public/favicon.svg and the PNGs
// in public/icons/ that index.html and public/manifest.webmanifest list.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public', 'icons');
const read = (name) => fs.readFileSync(path.join(ROOT, 'art', 'icon', name), 'utf8');

// [file, source, size]: rounded tiles for browsers and desktop installs; full
// squares where the system cuts its own shape (iOS, Android "maskable").
const JOBS = [
  ['icon-192.png', 'icon.svg', 192],
  ['icon-512.png', 'icon.svg', 512],
  ['maskable-192.png', 'icon-full.svg', 192],
  ['maskable-512.png', 'icon-full.svg', 512],
  ['apple-touch-icon.png', 'icon-full.svg', 180],
  ['favicon-32.png', 'icon.svg', 32],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'art', 'icon', 'icon.svg'), path.join(ROOT, 'public', 'favicon.svg'));
  const browser = await chromium.launch();
  for (const [file, source, size] of JOBS) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    const url = `data:image/svg+xml;base64,${Buffer.from(read(source)).toString('base64')}`;
    await page.setContent(`<style>html,body{margin:0;background:transparent}img{display:block}</style><img src="${url}" width="${size}" height="${size}">`);
    await page.waitForFunction(() => document.querySelector('img').complete);
    await page.screenshot({ path: path.join(OUT, file), omitBackground: true });
    await page.close();
    console.log(`public/icons/${file}`);
  }
  await browser.close();
})();
