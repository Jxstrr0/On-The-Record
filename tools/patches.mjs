#!/usr/bin/env node
// Draws a person's cloth patches (art/people/patches/<id>.svg) out as the
// picture the packers lay over their body texture (pack-lib.mjs addPatches).
// The PNG is kept in git so every machine packs the same lettering, whatever
// fonts it has. Then put them on:  node tools/repack.mjs --small-only <id>
//
//   node tools/patches.mjs reyes
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

for (const id of process.argv.slice(2)) {
  const file = (ext) => fileURLToPath(new URL(`../art/people/patches/${id}.${ext}`, import.meta.url));
  // Drawn four times too big and shrunk, so the small letters come out clean.
  const big = await sharp(file('svg'), { density: 72 * 4 }).png().toBuffer();
  await sharp(big).resize(1024, 1024, { kernel: 'lanczos3' }).png({ palette: false }).toFile(file('png'));
}
