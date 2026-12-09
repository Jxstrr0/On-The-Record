// Repo check: run by the "Check" workflow on every pull request and push.
//   node tools/check-repo.mjs
// Plain Node, no packages. It looks for things that must never be in this
// public repo (emails, phone numbers, key shapes) and for basic housekeeping.
// It can't recognise a name or a story: a person's read of the diff is still
// the real privacy check.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist']);
const SKIP_FILES = new Set(['package-lock.json']);
// Git-ignored local folders (download caches, screenshots): never committed.
const SKIP_PATHS = new Set(['art/out/tmp', 'shots', 'itch']);
const TEXT = /\.(md|txt|json|ts|js|mjs|html|css|yml|yaml|py|svg|csv|toml)$/i;
const MAX_BYTES = 5 * 1024 * 1024; // big files belong on Cloudflare storage

const problems = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const path = join(dir, name);
    if (SKIP_PATHS.has(relative(ROOT, path))) continue;
    const info = statSync(path);
    if (info.isDirectory()) walk(path);
    else check(path, info.size);
  }
}

// Shapes that should never appear. Each has a plain-language reason.
const SHAPES = [
  [/[A-Za-z0-9._%+-]+@(?!users\.noreply\.github\.com|anthropic\.com)[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, 'an email address'],
  [/(?<![\d.])(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}(?!\d)/g, 'a phone number'],
  [/sk-ant-[A-Za-z0-9_-]{10,}|sk_live_[A-Za-z0-9]{10,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}/g, 'an API key or token'],
  [/(?<![0-9a-f])[0-9a-f]{32}(?![0-9a-f])/gi, 'a 32-character id (account or zone ids look like this)'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/g, 'a private key'],
];

function check(path, size) {
  const rel = relative(ROOT, path);
  if (/(^|\/)\.env(\.|$)/.test(rel)) problems.push(`${rel}: .env files must never be committed`);
  if (size > MAX_BYTES) problems.push(`${rel}: ${(size / 1048576).toFixed(1)} MB is too big for git; put it on Cloudflare storage`);
  if (!TEXT.test(rel) || SKIP_FILES.has(rel)) return;
  const text = readFileSync(path, 'utf8');
  for (const [pattern, what] of SHAPES) {
    for (const match of text.matchAll(pattern)) {
      // The visit counter's token is public by design (it only sends visit
      // counts): the one 32-character id allowed, and only in its beacon tag.
      if (text.slice(Math.max(0, match.index - 30), match.index).endsWith(`data-cf-beacon='{"token": "`)) continue;
      const line = text.slice(0, match.index).split('\n').length;
      problems.push(`${rel}:${line}: looks like ${what}`);
    }
  }
}

walk(ROOT);

// Housekeeping.
const version = readFileSync(join(ROOT, 'VERSION'), 'utf8').trim();
if (!/^\d+\.\d+\.\d+\.\d+$/.test(version)) problems.push(`VERSION should be four numbers (Major.Minor.Patch.Build), not "${version}"`);
try {
  readFileSync(join(ROOT, 'CREDITS.md'), 'utf8');
} catch {
  problems.push('CREDITS.md is missing');
}

if (problems.length) {
  console.log(`Repo check found ${problems.length} problem(s):`);
  for (const p of problems) console.log(`  - ${p}`);
  process.exit(1);
}
console.log('Repo check passed.');
