# Notes for Claude

**On the Record** is Longlight Interactive's courtroom career game: 118
cases from intake to verdict in a realistic 3D office and courtroom, set in the
fictional province of Northmark (capital Carrow). Your win/loss record is your
career. Owner: Kelbo (GitHub `Jxstrr0`).

- **Plan of record:** `docs/HANDOFF.md`. Section 2 is settled; don't reopen it.
  Section 12 lists what's still open. Progress lives in `docs/STATUS.md`.
- **Live at** https://ontherecord.longlight.games/ (GitHub Pages from Actions;
  DNS line in `Jxstrr0/longlight-assets` `dns/records.json`). Listed on
  longlight.games since 4 December 2026 (Kelbo), as the studio's spotlight
  game; version 1.0 released 6 December 2026 (Kelbo): the page no longer carries `noindex`, `robots.txt` lets
  search engines in, and the Longlight Passport bridge
  (`public/passport-stamp.html`) is on.

## Working on this repo

- **Branch, PR, squash-merge on green.** Kelbo allows merging your own PRs once
  the **Check** job passes. Never push straight to `main`. Never merge someone
  else's PR on a green check alone: tell Kelbo.
- Before pushing, run `npm run check` (type check, tests, repo check, build).
- Kelbo is a beginner-plus coder who reviews on his phone. Explain changes in
  plain language; post screenshots or a playable link. Never ask for anything
  that needs his PC.
- Ask questions as short multiple-choice prompts, a few at a time.
- **Canadian spelling** in all game text and docs (colour, honour, defence,
  centre, licence as a noun).
- Commits are authored as `Jxstrr0 <322161611+Jxstrr0@users.noreply.github.com>`
  with the Claude co-author trailer.
- Scope is ambitious on purpose. Raise trade-offs; never cut silently.

## Privacy (the repo is public)

Everything here is public: files, commit messages, PR text, Actions logs and
history. Use the name **Kelbo** only, never a real name, initials, email,
address or anything personal. No keys, tokens or passwords. Credits and
licences for every outside asset go in `CREDITS.md` the day the asset arrives.
`tools/check-repo.mjs` scans for emails, phone numbers and key shapes, but your
own read of the diff is the real check.

## Money

- **Never spend ElevenLabs credits** (voices, auditions, sound effects) without
  a script sheet, a quote and Kelbo's explicit yes in the conversation.
  Regenerate changed lines one at a time, never a whole case.
- Anything else paid (asset stores, Cloudflare beyond the free tier, design
  credits) needs a plain-language cost and a yes first.

## Tech

- **Stack:** TypeScript (strict), Vite (`base: './'`), three.js 0.187 from npm,
  plain DOM interface, Vitest. Node 22.
- **Layout:** `game/` (engine, rules, interface), `cases/` (one data file per
  case plus script sheets), `art/` (headless Blender build scripts and
  exported scenes), `tools/` (case validator, balance bots, lip-sync bake,
  voice sheet tools, repo check), `docs/` (design, bibles, writing guide,
  continuity ledger), `tests/`.
- **The rules engine (`game/rules/`) is pure:** no DOM, no three.js, no clock,
  no `Math.random`. Every roll comes from a named seeded stream
  (`game/rules/rng.ts`). `tests/rules-purity.test.ts` enforces it. Tuning
  numbers live in data tables, not inline.
- **Case cards:** the menus, career screens, firm and bench see every case
  through its card (`game/rules/meta.ts`), built from the case files at
  build time; the full file loads only when a case is opened
  (`loadCase`, `game/cases.ts`). A screen that needs a new fact about
  every case adds it to the card, never an eager import of case files.
- **Versions:** four numbers in `VERSION` (`Major.Minor.Patch.Build`).
  `package.json` keeps a three-number version players never see. Changing
  `VERSION` on `main` publishes a GitHub Release (`release.yml`).
- **Storage names (reserved):** localStorage `otr.*` (each chair's career
  under `otr.career.defence` / `otr.career.crown`, `otr.slot` the one in
  play, `otr.career.<chair>.unread` a career that couldn't be read, put
  aside before a new one replaced it), IndexedDB `otr`, caches `otr-`, save code `OTR1:`, backup file
  `on-the-record-backup-YYYY-MM-DD.txt`.
  Never clear anything outside the `otr` prefix. A quick case or case of
  the day left part-way is under `otr.quick` (1.17.0.0, Kelbo 25 December
  2026; `loadQuick`, `keepQuick` in `game/ui/save.ts`): this phone only, not
  a save key, never in a save code, a backup or the cloud copy.
- **Case of the day** (1.9.0.0, Kelbo 11 December 2026): one stage 1 or 2
  case a day from the start screen, the same for everyone and with the same
  rolls, played outside any career like the quick case (`PlayScreen`'s
  `daily` seat). Rules in `game/rules/daily.ts` stay pure: the interface
  hands in the phone's calendar day as a `YYYY-MM-DD` key
  (`game/ui/daily.ts`). The day's first verdict keeps a day streak and daily
  points (a daily rank) under `otr.daily`, on this phone only: not a save
  key, never in a save code, a backup or the cloud copy, and always read
  through `tidyDaily`. Changing the pool, the shuffle or the seed changes
  the day's case for everyone, so do it only on purpose. Its play counts
  reuse the quick case's notes (`game_started` how "daily").
- **Cloud backup** (`game/ui/cloud.ts`, 1.1.0.0, Kelbo 8 December 2026):
  off until the player switches it on in Your career › Saves. Then both
  chairs' `OTR1:` codes, joined by `$`, go to Longlight's shared cloud saves
  Worker at `https://saves.longlight.games/v1/ontherecord/` (source and
  tests in `Jxstrr0/Kelbo.Website` `.github/worker/saves.js`), and Restore
  from cloud reads each part through `decodeSave`. It looks at the copy
  before it replaces it (1.17.1.0): if another device sent a different one
  it pauses, and the player picks which to keep. Every send says which copy
  it means to replace (`over`, 1.17.2.0, Kelbo 26 December 2026), and a 409
  means look again: never send without `over` to get through. The cloud code lives
  under `otr.cloud` on this phone only: never in a save, a backup code, or a
  request body. The itch.io copy keeps no cloud code (1.7.0.1, `restoreOnly`,
  `docs/ITCH.md`): every itch game shares one storage area, so there the key
  is never read or written, nothing is sent, and Restore from cloud uses the
  typed code once. A stored Supporter answer is ignored there too.
- **Longlight Supporter perks** (1.2.0.0, Kelbo 8 December 2026):
  `game/ui/supporter.ts` asks `https://account.longlight.games/api/me`
  (a yes or a no, never an email) and keeps a yes under `otr.supporter`
  on this phone (60 days while signed out, because Safari may end the
  sign-in after about a week; a signed-in "no" clears it). Never in a save,
  a backup code or the cloud copy. Supporters see a certificate and a desk
  nameplate in the office (`game/render/supporter-props.ts`), lilac menus
  as a Settings choice (`otr.menu`) and a badge on the home screen
  (`game/ui/supporter-line.ts`); Credits thanks every supporter for
  everyone. Looks only: never gate anything that is free.
- **Why support lines** (1.5.0.0, Kelbo 8 December 2026):
  `game/ui/support-lines.ts` holds three quiet lines, each a link to
  `longlight.games/support.html`: the start screen's foot, the foot of
  Settings, and the verdict after a won case (once a visit, a module flag,
  nothing stored). Supporters never see them. Keep them short and never pushy.
- **Anonymous play counts** (1.8.0.0, Kelbo 11 December 2026: PostHog play
  counts in every game, the way Prairie Engine Works does it):
  `game/ui/analytics.ts` sends short notes to PostHog in its cookieless mode
  (nothing stored on the phone, no id, IP thrown away; no SDK, the file
  builds each POST to `https://us.i.posthog.com/i/v0/e/` itself):
  `$pageview`, `game_ready {load_s}`, `game_started {how, first}` (Continue,
  a new career, the quick case, the case of the day, the bench), `case_finished {won, outcome,
  via, quick}` (the verdict's first page), `support_tapped {from}` and
  `$pageleave`, each with the version and seconds played. `clean` lets
  through numbers, true or false and short plain words only: never send a
  save, a save or cloud code, a firm name or anything typed, and never add an
  id. Sent only from ontherecord.longlight.games; off on itch (`ON_ITCH`)
  and when Settings › Help and about › Play counts is Off (`otr.analytics`,
  "off" only, not a save key: never in a save code, a backup or the cloud
  copy). No screen recordings. A new note or a new fact on one needs the
  studio's privacy page (`privacy.html` in `Jxstrr0/Kelbo.Website`) kept
  true. The numbers live in PostHog, never in this repo.
- **Longlight Passport:** the stamp lives under `otr.passport`
  (`game/ui/passport.ts`), rebuilt from the career on every save; it is not
  a save and not in backups. `game/ui/passportStamp.ts` and
  `public/passport-stamp.html` are the studio kit: change nothing in them
  but the page's key (its script is allowed by fingerprint).
- **Big files** (voice lines, 3D scenes over a few MB) go to
  `Jxstrr0/longlight-assets` under `files/ontherecord/`, served from
  `https://assets.longlight.games/ontherecord/`. Kelbo OK'd the game loading
  from that host on 3 December 2026 (voice lines first, in `voice/`, named by
  line ID; sound effects and music in `sound/` since 4 December 2026,
  `docs/SOUND.md`). It is the game's only outside host for files. The
  outside scripts are Cloudflare Web Analytics, the cookieless visit counter at the end
  of `index.html`, like every Longlight game (4 December 2026), and
  Cloudflare Turnstile, the "I'm human" check, loaded only when the
  Feedback form opens. The play counts post to PostHog (`us.i.posthog.com`)
  with no script of PostHog's.
- **Feedback form** (`game/ui/feedback.ts`, Kelbo's pick, 5 December
  2026): opened from the home menu, the docket and the verdict. It posts
  to `https://contact.longlight.games/`, Longlight's `contact-form`
  Worker (reference copy in `Jxstrr0/Kelbo.Website`
  `.github/worker/contact-form.js`), which emails Kelbo; the game's
  origin is on its list and the Turnstile widget's. With the player's
  say-so it adds where they are, the build, screen size, main settings
  and browser; never a save code. Text the player sees about what's sent
  must stay true to `feedbackDetails`.
- **Page policy:** the build writes a Content-Security-Policy into
  `dist/index.html` (`scripts/page-policy.mjs`, run by `npm run build`). The
  browser refuses anything not on it, so a new outside address, or a new kind
  of thing the page loads, must be added there in the same PR and played
  through on a phone-sized screen with the 3D on. `npm run dev` has no policy.
  It allows `'unsafe-eval'` only because three.js's KTX2 texture transcoder
  needs it.
- **Save safety:** a save can come from anyone (a pasted code, a hand-edited
  phone). `tidyCareer` (`game/rules/career.ts`) rebuilds every career read
  from storage or a code field by field: unknown fields and broken record
  entries are dropped, numbers must be real and in range, and `__proto__`
  never comes across. A new field in the career needs a line there.
  `tests/save-safety.test.ts` covers it. The interface never uses
  `innerHTML`; keep it that way.
- **Look:** realistic 3D, modern glass, fixed cameras. Since 1.6.0.0 (Kelbo,
  8 December 2026: "less Claude") the interface has its own courthouse look:
  ink navy `#0F141B`, parchment `#F2ECDF`, brass `#C9A45C` (Defence, main
  buttons), steel blue `#8FB3D9` (Crown, links), Source Serif 4 titles and
  Public Sans text (self-hosted in `public/fonts/`), square corners and
  hairline rules (`--brass`, `--steel`, `--serif` at the top of
  `game/style.css`). Clay and purple are Kelbo's studio colours: keep them
  (and Space Grotesk) for studio pieces only, the logo, the studio line, the
  Supporter badge and the Supporters' lilac menus. Logo files in `public/brand/` are the official press-kit copies:
  never redraw or recolour them. Footer line: `© <year> Kelbo / Longlight
  Interactive`. The issues board never relies on colour alone.
- **Every screen past the start** (1.18.0.0, Kelbo 1 January 2027): the menu
  button in the top bar, `ask()` instead of `window.confirm`, and choices a
  keyboard can pick (`numbered`, `data-hotkey`). Dark on every device: no
  light theme. How: `docs/MENUS.md`.
- **Loading and access** (1.19.0.0): downloads for the 3D go through
  `game/net.ts` (`retry`, then `whenBack`), and a room that loads shows
  `showLoading` (`game/ui/loading.ts`; its soft pictures come from
  `tools/room-stills.cjs`, run again after a rebake). Anything that moves asks
  `lessMotion()`, never `matchMedia`. Words a screen reader should hear go
  through `announce()`, not a new `aria-live` box. Settings on this phone
  only: `otr.motion` (Less motion), `otr.soundwords` (Sound effects in words).
- **Small text and quiet rooms** (1.20.0.0): no text under 0.75rem, and a tap
  is 44 px. A 3D view says when it is `quiet` (`FramePace`, `game/render/room.ts`)
  and then draws about 30 times a second. `main.ts` reaches the trial and bench
  screens only through `playScreens()` and `benchScreens()`, never a plain import.
- **Start screen** (1.4.0.0, Kelbo 8 December 2026: one start screen layout
  in every Longlight game, each keeping its own look): `renderHome`
  (`game/ui/home.ts`) has the title, one big Continue / Start your career,
  this game's own doors, then the row every game shares, **Saves** (a dot
  from `savePlaces`, the Settings Saves badge's count), **Settings** and
  **Help** (`helpPanel`), in that order, and the studio foot. Keep new doors
  out of the shared row.
- Studio-wide facts (names already taken, reusable systems in other games):
  `Jxstrr0/Kelbo.Website` `.github/LONGLIGHT-STUDIO.md`.

## Reuse first, keep it lean

A preference, not a hard rule (Kelbo, 20 December 2026: fewer tokens spent and less code to look after).

- Before writing something new, look for what the repo already has: an existing helper, table or module, the language's standard library, or a built-in browser or platform feature.
- Add no new dependency, package, CDN script or outside service without a reason written in the PR.
- Make the smallest change that does the job. Don't refactor or tidy beyond the task.
- For bigger changes (a new feature, or edits across several files, not a one-liner), run `/simplify` on the diff before opening the PR.
