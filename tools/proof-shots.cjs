// Screenshots of the 3D pipeline test (?proof=1) for review on a phone.
// Run `npm run build && npx vite preview --port 8123` first, then:
//   node tools/proof-shots.cjs        (writes shots/proof-*.png)
const { chromium } = require('playwright');

(async () => {
  // Software WebGL so it runs on machines with no GPU.
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const sizes = { phone: { width: 390, height: 844 }, desktop: { width: 1280, height: 720 } };
  const errors = [];
  for (const [tag, viewport] of Object.entries(sizes)) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 2, colorScheme: 'dark' });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('http://localhost:8123/?proof=1');
    await page.waitForSelector('.proof[data-ready]', { timeout: 90000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `shots/proof-${tag}-counsel.png` });
    await page.click('text=Play a line');
    await page.waitForTimeout(600);
    await page.click('text=Close-up');
    await page.waitForTimeout(400);
    await page.screenshot({ path: `shots/proof-${tag}-close.png` });
    await page.click('text=Wide');
    await page.waitForTimeout(600);
    await page.screenshot({ path: `shots/proof-${tag}-wide.png` });
    await page.close();
  }
  console.log(errors.length ? `errors: ${errors.join('; ')}` : 'no page errors');
  await browser.close();
})();
