// Writes the page's Content-Security-Policy into dist/index.html after a build.
// The policy is a list the browser enforces: which files the page may run and
// where it may send anything. A script slipped in from anywhere else (a
// tampered package, markup from a save) is refused, and so is sending a save
// to an outside address.
//
// Any inline script in the built page is allowed by its fingerprint, worked
// out here from the page as built, so editing one needs no change here.
// `npm run dev` has no policy; only builds do. A new outside address, or a new
// kind of thing the page loads, must be added here in the same PR.
//
// Adapted from Hull Down scripts/page-policy.mjs (4 December 2026).
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Cloudflare Web Analytics, the cookieless visit counter (CLAUDE.md, Tech). */
const COUNTER_SCRIPT = 'https://static.cloudflareinsights.com';
const COUNTER_REPORT = 'https://cloudflareinsights.com';
/** The studio's asset host: the recorded voice lines, sound effects and music (CLAUDE.md, Tech). */
const ASSETS = 'https://assets.longlight.games';
/** The folders on it the game reads with fetch: effects and room tones decoded for Web Audio, and
 *  music fetched ahead of its cue (game/sound/engine.ts); voice lines fetched ahead of their turn
 *  (game/voice/player.ts, primeVoice). */
const SOUND = `${ASSETS}/ontherecord/sound/`;
const VOICE = `${ASSETS}/ontherecord/voice/`;
/** The Feedback form (game/ui/feedback.ts): Cloudflare Turnstile's "I'm human" check (its script and its frame), loaded only when the form opens. */
const HUMAN_CHECK = 'https://challenges.cloudflare.com';
/** Where the Feedback form sends a note: Longlight's contact-form Worker, which emails it to Kelbo (Kelbo.Website .github/worker/contact-form.js). */
const FEEDBACK = 'https://contact.longlight.games';
/** Cloud backup (game/ui/cloud.ts), off until the player switches it on: Longlight's shared cloud
 *  saves Worker, which keeps a copy of the backup code (Kelbo.Website .github/worker/saves.js). */
const CLOUD = 'https://saves.longlight.games/v1/ontherecord/';
// The Longlight Supporter check (game/ui/supporter.ts): a yes or a no, never an email.
const SUPPORTER = 'https://account.longlight.games/api/me';
/** Anonymous play counts (game/ui/analytics.ts): PostHog's cookieless notes, posted only from
 *  ontherecord.longlight.games and only while Settings › Play counts is On. */
const PLAY_COUNTS = 'https://us.i.posthog.com';

/** The sha256 fingerprint of each inline script in the page, in the form the policy wants. */
export function inlineScriptHashes(html) {
  const hashes = [];
  for (const match of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    const attrs = match[1] ?? '';
    if (/\ssrc\s*=/.test(attrs)) continue;
    hashes.push(`'sha256-${createHash('sha256').update(match[2]).digest('base64')}'`);
  }
  return hashes;
}

/** The policy for a built page. Everything is the game's own files unless a line says otherwise. */
export function pagePolicy(html) {
  return [
    "default-src 'self'",
    // The game's own scripts, any inline script by fingerprint, and the visit counter.
    // 'wasm-unsafe-eval' lets the 3D kit start its WebAssembly decoders (meshopt and the
    // KTX2 texture transcoder). 'unsafe-eval' is there only because three.js's KTX2
    // transcoder (public/basis/basis_transcoder.js) builds functions from strings and every
    // room's textures fail without it (the same allowance Season Ticket makes).
    // Inline scripts and outside scripts stay refused, which is what stops injected markup.
    // The Feedback form's human check is the one other outside script.
    ['script-src', "'self'", "'wasm-unsafe-eval'", "'unsafe-eval'", ...inlineScriptHashes(html), COUNTER_SCRIPT, HUMAN_CHECK].join(' '),
    // Screens set sizes and colours with style attributes.
    "style-src 'self' 'unsafe-inline'",
    // The 3D kit's textures are pictures made in the browser (blob: and data:).
    "img-src 'self' data: blob:",
    "font-src 'self'",
    // Voice lines, effects and music play from the asset host.
    `media-src 'self' blob: ${ASSETS}`,
    // The game fetches its own files, and its sound and voice folders on the asset host (Web
    // Audio decodes effects from there; music and the next voice lines are fetched ahead so they
    // start on cue); blob: and data: are the 3D kit reading its own textures.
    // The Feedback form posts to the contact-form Worker, cloud backup to the saves Worker, and
    // the Supporter check asks the account Worker for a yes or a no, and the play counts go to PostHog.
    `connect-src 'self' blob: data: ${SOUND} ${VOICE} ${COUNTER_REPORT} ${FEEDBACK} ${CLOUD} ${SUPPORTER} ${PLAY_COUNTS}`,
    // The texture transcoder runs in workers the 3D kit builds in the browser (blob:).
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    // The human check draws itself in a frame from Cloudflare; no other frame.
    `frame-src ${HUMAN_CHECK}`,
    "base-uri 'self'",
    "form-action 'none'",
  ].join('; ');
}

/** The page with the policy as the first thing after the charset line, before any script. */
export function withPolicy(html) {
  if (html.includes('http-equiv="Content-Security-Policy"')) throw new Error('The page already has a policy.');
  const charset = /<meta charset="[^"]*"\s*\/?>/i;
  if (!charset.test(html)) throw new Error('No charset line to put the policy after.');
  const policy = pagePolicy(html).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  return html.replace(charset, (line) => `${line}\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`);
}

function main() {
  const page = fileURLToPath(new URL('../dist/index.html', import.meta.url));
  const html = readFileSync(page, 'utf8');
  writeFileSync(page, withPolicy(html));
  console.log(`Page policy: written, ${inlineScriptHashes(html).length} inline scripts allowed by fingerprint.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
