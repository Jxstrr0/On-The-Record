// Screenshot tour of the text prototype, for phone review.
//   npm run build && npx vite preview --port 8123 &   then   node tools/shots.cjs
// Needs Playwright (installed in the Claude cloud workspace, not a project
// dependency). Plays case 1 with a simple pattern and saves PNGs to shots/.
// SCHEME=light for the light theme, URL=... for another address.
const { chromium } = require('playwright');
const fs = require('node:fs');
const OUT = process.env.OUT || 'shots';
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, colorScheme: process.env.SCHEME || "dark" });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const shot = (n, full = false) => p.screenshot({ path: `${OUT}/${n}.png`, fullPage: full });
  await p.goto(process.env.URL || 'http://localhost:8123/');
  await p.waitForTimeout(400);
  await shot('s1-title');
  await p.click('text=Play case 1');
  await shot('s2-intake', true);
  await p.click('text=Open the case board');
  await p.click('.lead:has-text("Sit down with Tyler") >> text=Follow this lead');
  await p.click('.lead:has-text("GPS") >> text=Follow this lead');
  await shot('s3-invest');
  await p.click('.lead:has-text("911") >> text=Follow this lead');
  await p.click('.lead:has-text("Constable Reyes") >> text=Follow this lead');
  await p.waitForTimeout(200);
  await shot('s4-pretrial', true);
  if (await p.$('text=Turn it down')) await p.click('text=Turn it down');
  await p.click('input[value="wrong-man"]');
  await p.click('text=Bring this motion');
  await p.click('text=Go to court');
  await p.waitForTimeout(300);
  await shot('s5-themes');
  await p.click('.btn--pick >> nth=0');
  await p.click('.btn--pick >> nth=1');
  await p.click('text=Make the opening');
  await p.waitForTimeout(300);
  await shot('s6-trial');
  let objShot = false;
  for (let i = 0; i < 400; i++) {
    if (await p.$('text=See the result')) { await p.click('text=See the result'); break; }
    const picks = await p.$$('.actions .btn--pick');
    if (picks.length) {
      const n = Math.min(3, picks.length);
      for (let k = 0; k < n; k++) await p.click(`.actions .btn--pick >> nth=${k}`);
      await p.click('.actions .btn--primary');
      continue;
    }
    const letgo = await p.$('text=Let it go');
    if (letgo) {
      if (!objShot) { await shot('s7-objection'); objShot = true; }
      await letgo.click();
      continue;
    }
    const call = await p.$('.actions button:has-text("Call ")');
    if (call) { await call.click(); continue; }
    const act = await p.$('.actions .btn--question, .actions .btn--press, .actions .btn--impeach, .actions .btn--exhibit');
    if (act && i % 3 !== 2) { await act.click(); continue; }
    const fin = await p.$('.actions button:has-text("Nothing further")');
    if (fin) { await fin.click(); continue; }
    const rest = await p.$('.actions button:has-text("Close your case")');
    if (rest) { await rest.click(); continue; }
  }
  await p.waitForTimeout(300);
  await shot('s8-result', true);
  console.log('errors', errs);
  await b.close();
})();
