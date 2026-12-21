// The portraits pinned on the case board (public/board/<name>.webp, 300×320):
// people from the 3D cast, head and shoulders, each against a plain backdrop,
// through the look picker's preview (?lookshot=<id>, game/render/look-preview.ts).
// A still costs a few KB, so the board never loads a 3D person.
//   npm run dev -- --port 8124 &   then   node tools/board-portraits.cjs [names...]
// Needs Playwright (installed in the Claude cloud workspace, not a project
// dependency) and sharp (already in node_modules, for WebP).
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('node:fs');

const URL = process.env.URL || 'http://localhost:8124/';
// top: how far down the 440-pixel-high picture the crop starts.
const PEOPLE = {
  dupuis: { wall: '#8d9299', top: 14 },
  reyes: { wall: '#5d6b7c', top: 14 },
  becker: { wall: '#9a8f76', top: 48 },
};
const casting = JSON.parse(fs.readFileSync('art/people/casting.json', 'utf8')).characters;

(async () => {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PEOPLE);
  // Software WebGL so it runs on machines with no GPU.
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all(
    names.map(async (name) => {
      const { wall, top } = PEOPLE[name];
      const page = await browser.newPage({ viewport: { width: 480, height: 440 }, deviceScaleFactor: 1 });
      // Someone with their own 3D person plays themselves; everyone else is dressed on their pool body.
      const pool = casting[name];
      await page.goto(`${URL}?lookshot=${pool ? pool.body : name}&debug3d=1`);
      await page.waitForSelector('.look-preview[data-ready]', { timeout: 90000 });
      await page.evaluate(
        async ({ pool, name, wall }) => {
          const view = window.otrLook;
          view.scene.background.set(wall);
          if (pool) await view.show(pool.body, { top: pool.top, bottom: pool.bottom, hair: pool.hair, face: name });
        },
        { pool, name, wall },
      );
      // let the breathing settle into a neutral pose
      await page.waitForTimeout(1500);
      await sharp(await page.screenshot())
        .extract({ left: 120, top, width: 240, height: 256 })
        .resize(300, 320)
        .webp({ quality: 76 })
        .toFile(`public/board/${name}.webp`);
      console.log(`public/board/${name}.webp`);
    }),
  );
  await browser.close();
})();
