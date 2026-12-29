# On the Record on itch.io

Added 9 December 2026 (Kelbo: OTR and PEW go up on itch first).

## What is different in the itch copy

itch plays an uploaded web game from `https://html-classic.itch.zone`, inside a frame on the game's itch page. The game spots that address (`ON_ITCH`, `game/ui/on-itch.ts`) and:

- skips the Longlight Supporter check, the sign-in link and the why-support and Support Longlight links (no sign-in cookie reaches a frame on another site, and itch has its own Support button), and ignores a Supporter answer already in storage (1.7.0.1: the check never runs there, so only something else could have put it there);
- opens a short note in place of the feedback form, because the form's "I'm human" check only runs on ontherecord.longlight.games: feedback goes in the itch page's comments;
- says in Your career › Saves that its careers are kept apart from ontherecord.longlight.games, and that a backup code moves one across;
- sends no anonymous play counts and hides Settings › Play counts (1.8.0.0, `game/ui/analytics.ts`);
- keeps no cloud code (1.7.0.1, below).

Voices, music and sound come from `assets.longlight.games`, whose allowed list (R2 CORS) has had `https://html-classic.itch.zone` on it since 9 December 2026 (Kelbo's yes), so the itch copy has sound.

## Shared storage, and why the itch copy keeps no cloud code

itch.io is not on the browsers' list of sites whose sub-addresses belong to different owners, and every uploaded game runs from the one address above. So every itch game shares one storage area: another developer's itch game can read, change or wipe what this one keeps there. Saves hold nothing personal, and every career read from storage goes through `tidyCareer`, but a cloud code is a key. Another itch game could read it and fetch or overwrite the cloud copy, or plant a code of its own so this game sent the careers to a copy it could read.

So in the itch copy (`restoreOnly` in `game/ui/cloud.ts`, set from `ON_ITCH` in `game/ui/save.ts`; red-team round of 9 December 2026):

- the cloud key (`otr.cloud`) is never read and never written, and no copy is ever sent: Your career › Saves shows no switch, no Back up now and no stored code;
- **Restore from cloud** stays (Your career › Saves, and Load a career on the start screen): type the cloud code from ontherecord.longlight.games, the copy is fetched (the saves Worker accepts itch's address, Kelbo.Website #517) and each chair's code goes through `decodeSave`, and the cloud code is then forgotten;
- to take a career from itch to ontherecord.longlight.games, use its backup code or backup file.

`tests/cloud.test.ts` covers it.

## Making the zip

```
npm run build
node scripts/itch-zip.mjs
```

It lands in `itch/` (ignored by git). At 1.17.2.1 it is **983 files and about 389 MB**. itch's limits are 1,000 files, 500 MB unpacked and 200 MB a file, and the script stops if the game passes one. The build itself has 1,168 files, so the script packs the people's 186 manifests into one, `proof/people/all.json`, and the itch copy reads that (`readManifest`, `game/render/person.ts`). Nearly all the size is `proof/` (the courtrooms and people). There is room for about 17 more files: before adding more cases or people, pack something else the same way (`voice/words/` is 124 files) or move `proof/` to the asset host.

## Upload settings (the game's itch edit page)

- Kind of project: **HTML**. Upload the zip and tick **This file will be played in the browser**.
- Embed options: viewport **960 × 640**. Tick **Mobile friendly** (orientation: Portrait), **Fullscreen button** on, and **Automatically start on page load** off.
- Uploading a new zip replaces the old one. Saves stay, because itch keeps the same address.
