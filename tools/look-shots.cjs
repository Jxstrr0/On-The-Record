// The look picker's pictures (public/looks/<id>.webp, 180×196, shown at
// half size): each player look in game/looks.ts, head and shoulders, from
// the picker's own 3D view (?lookshot=<id>, game/render/look-preview.ts).
//   npm run dev -- --port 8124 &   then   node tools/look-shots.cjs [ids...]
// Needs Playwright (installed in the Claude cloud workspace, not a project
// dependency) and sharp (already in node_modules, for WebP).
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('node:fs');

const URL = process.env.URL || 'http://localhost:8124/';
const all = [...fs.readFileSync('game/looks.ts', 'utf8').matchAll(/id: '(player_[a-z]+)'/g)].map((m) => m[1]);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : all;

(async () => {
  // Software WebGL so it runs on machines with no GPU.
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 180, height: 196 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const id of ids) {
    await page.goto(`${URL}?lookshot=${id}`);
    await page.waitForSelector('.look-preview[data-ready]', { timeout: 90000 });
    // let the breathing settle into a neutral pose
    await page.waitForTimeout(1500);
    const png = await page.screenshot();
    await sharp(png).webp({ quality: 82 }).toFile(`public/looks/${id}.webp`);
    console.log(`public/looks/${id}.webp`);
  }
  console.log(errors.length ? `errors: ${errors.join('; ')}` : 'no page errors');
  await browser.close();
})();
