// The soft colours shown while a 3D room downloads (game/ui/loading.ts):
// takes a picture of each empty room, shrinks it to a few dozen pixels and
// writes them all to game/ui/room-stills.json, small enough to ship with the
// game. Run it again after a room is rebaked.
//
//   npx vite --port 5199 &   then   NODE_PATH=$(npm root -g) node tools/room-stills.cjs

const { writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');
const sharp = require('sharp');

const COURTS = ['provincial', 'kingsbench', 'appeal'];
const OFFICES = ['office1', 'office1c', 'office2', 'office2c', 'office3', 'office3c', 'office4', 'chambers1', 'chambers2', 'chambers3'];
const BASE = process.env.BASE || 'http://localhost:5199/';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 480, height: 360 } });
  await page.goto(BASE);
  const out = {};
  for (const room of [...COURTS, ...OFFICES]) {
    await page.evaluate(
      async ([room, court]) => {
        window.still?.dispose();
        const v = court
          ? await (await import('/game/render/court.ts')).CourtView.open({ base: '/', room, robed: false, seats: [], judge: '', voiceGroups: [], counsel: { crown: '', defence: '' } })
          : await (await import('/game/render/office.ts')).OfficeView.open('/', room, { idle: true, interactive: false });
        window.still = v;
        v.el.style.cssText = 'position:fixed;inset:0;z-index:99999;opacity:1';
        document.body.append(v.el);
        if (court) v.cut('wide');
        else v.go('wide', true);
      },
      [room, COURTS.includes(room)],
    );
    await page.waitForTimeout(1500);
    const shot = await page.screenshot({ timeout: 90000 });
    if (process.env.SHOTS) writeFileSync(join(process.env.SHOTS, `still-${room}.png`), shot);
    const tiny = await sharp(shot).resize(40, 30).webp({ quality: 60 }).toBuffer();
    out[room] = `data:image/webp;base64,${tiny.toString('base64')}`;
    console.log(room, tiny.length, 'bytes');
  }
  await browser.close();
  writeFileSync(join(__dirname, '..', 'game', 'ui', 'room-stills.json'), `${JSON.stringify(out, null, 1)}\n`);
})();
