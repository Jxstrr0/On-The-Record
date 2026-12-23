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
const PEOPLE = `
  abbey abernathy ambrose amundsen anjali arcand arsenault ashby babiuk bachand bayliss beaulac beaulieu
  becker bekkers bhullar bly brandvold brekke brennan calloway charpentier cheung dacosta danylo delorme
  desjarlais dhaliwal dmytruk dupuis dyck dziedzic eberle esau evan fairbairn fediuk fenn fiddler finn fisk
  fyfe gagne gareau goertzen grewal haddad hanowski haugen haverstock hiebert hiltz holloway hrynchuk kachur
  karimi kell kirkness kostash kostiuk kovacs kuzma kyle lachance lam lauzon lepine lindell lusk mapplebeck
  marangoni martel moss mwangi nakamura natarajan ngo nolin nordstrom oduya okimaw okonjo okoro ostergaard
  ouellette pahl pankratz peake pelchat pelletier pelly petrenko pettigrew poitras pruden purcell pyne quast
  quinlan quintero redekop reimer reyes rourke ruthven ruzicka sadeghi sandvik sarna sawchyn seaborn semenko
  solberg stobbe strathy strom sundqvist sutter teichroeb thakkar thibodeau tkachuk trudel tymchuk vandale
  vandenberg vantassel varden varga villeneuve vold warkentin wasylyshen weber whitecalf whitfield wiens
  wierzba wozniak yakimchuk zayac zurowski
`.trim().split(/\s+/);
// The backdrops, dealt out by name so a face keeps its own when others are added.
const WALLS = ['#8d9299', '#9a8f76', '#5d6b7c', '#7f8a80', '#a08a7c'];
const wallFor = (name) => WALLS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % WALLS.length];
const casting = JSON.parse(fs.readFileSync('art/people/casting.json', 'utf8')).characters;

/** Head and shoulders, whoever's height and hat: the crop hangs from the top of the
 *  head, which is the first row that isn't backdrop. */
async function crop(png) {
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const off = (x, y) => [0, 1, 2].some((c) => Math.abs(data[(y * width + x) * channels + c] - data[c]) > 14);
  let top = 0;
  while (top < height && Array.from({ length: width }, (_, x) => off(x, top)).filter(Boolean).length < 6) top++;
  // the middle of the head, a little way down
  const row = Array.from({ length: width }, (_, x) => x).filter((x) => off(x, Math.min(height - 1, top + 45)));
  const middle = (row[0] + row[row.length - 1]) / 2;
  const w = 216;
  const h = 230;
  const box = { left: Math.round(Math.max(0, Math.min(width - w, middle - w / 2))), top: Math.max(0, Math.min(height - h, top - 22)), width: w, height: h };
  return sharp(png).extract(box).resize(300, 320);
}

async function shoot(browser, name) {
  const page = await browser.newPage({ viewport: { width: 480, height: 440 }, deviceScaleFactor: 1 });
  // Someone with their own 3D person plays themselves; everyone else is dressed on their pool body.
  const pool = casting[name];
  await page.goto(`${URL}?lookshot=${pool ? pool.body : name}&debug3d=1`);
  await page.waitForSelector('.look-preview[data-ready]', { timeout: 90000 });
  await page.evaluate(
    async ({ pool, name, wall }) => {
      const view = window.otrLook;
      view.scene.background.set(wall);
      if (pool) await view.show(pool.body, { ...pool, face: name });
      // Catch them with their head level: watch a while, then stop at the next moment as good as the best.
      const p = view.person;
      // eyes open: no blink starts while they're being watched
      p.blinkStart = -1;
      p.nextBlink = Infinity;
      const head = p.bones.head;
      const axes = [0, 1, 2].map((i) => head.position.clone().setFromMatrixColumn(head.matrixWorld, i).normalize().y);
      const up = axes.map(Math.abs).indexOf(Math.max(...axes.map(Math.abs)));
      const level = () => {
        p.update(1 / 15);
        p.body.updateMatrixWorld(true);
        return Math.abs(head.position.clone().setFromMatrixColumn(head.matrixWorld, up).normalize().y);
      };
      const best = Math.max(...Array.from({ length: 300 }, level));
      for (let i = 0; i < 900 && level() < best - 0.004; i++);
      p.update = () => {};
    },
    { pool, name, wall: wallFor(name) },
  );
  await page.waitForTimeout(300);
  await (await crop(await page.screenshot())).webp({ quality: 76 }).toFile(`public/board/${name}.webp`);
  console.log(`public/board/${name}.webp`);
  await page.close();
}

(async () => {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : PEOPLE;
  // Software WebGL so it runs on machines with no GPU.
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  // a few at a time: each one is a whole 3D page
  const next = names[Symbol.iterator]();
  await Promise.all([0, 1, 2].map(async () => { for (const name of next) await shoot(browser, name); }));
  await browser.close();
})();
