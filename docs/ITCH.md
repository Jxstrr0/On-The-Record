# On the Record on itch.io

Added 9 December 2026 (Kelbo: OTR and PEW go up on itch first).

## What is different in the itch copy

itch plays an uploaded web game from `https://html-classic.itch.zone`, inside a frame on the game's itch page. The game spots that address (`ON_ITCH`, `game/ui/on-itch.ts`) and:

- skips the Longlight Supporter check, the sign-in link and the why-support and Support Longlight links (no sign-in cookie reaches a frame on another site, and itch has its own Support button);
- opens a short note in place of the feedback form, because the form's "I'm human" check only runs on ontherecord.longlight.games: feedback goes in the itch page's comments;
- says in Your career › Saves that its careers are kept apart from ontherecord.longlight.games, and that a backup code or cloud backup moves one across.

Cloud backup works there, because the saves Worker accepts itch's address (Kelbo.Website #517). Voices, music and sound come from `assets.longlight.games`, whose allowed list (R2 CORS) has had `https://html-classic.itch.zone` on it since 9 December 2026 (Kelbo's yes), so the itch copy has sound.

On itch every game shares that one address, so another itch game can read this one's storage. Saves hold nothing personal, and every restore runs the save checks.

## Making the zip

```
npm run build
node scripts/itch-zip.mjs
```

It lands in `itch/` (ignored by git). At 1.6.1.0 it is **988 files and about 376 MB**. itch's limits are 1,000 files, 500 MB unpacked and 200 MB a file, and the script stops if the game passes one. Nearly all of it is `proof/` (the courtrooms and people). Before adding more scenes or people, plan to move `proof/` to the asset host, or pack it into fewer files.

## Upload settings (the game's itch edit page)

- Kind of project: **HTML**. Upload the zip and tick **This file will be played in the browser**.
- Embed options: viewport **960 × 640**. Tick **Mobile friendly** (orientation: Portrait), **Fullscreen button** on, and **Automatically start on page load** off.
- Uploading a new zip replaces the old one. Saves stay, because itch keeps the same address.
