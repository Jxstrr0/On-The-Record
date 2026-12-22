#!/usr/bin/env node
// Squeezes the 3D files already in public/proof/ again, without Blender's
// raw exports (they aren't kept: art/out/tmp/ is never in git). It does what
// tools/pack.mjs now does to a fresh export, starting from the packed file:
//   people/<id>.glb             re-compressed with meshopt's filters ("high")
//   people/<id>_small.glb       the phone copy, textures at half size (not
//                               for a player look: pack-lib.mjs hasSmall)
//   people/<id>.json            gains "small"
//   court/<room>_lightmap_small.ktx2   the baked light at half size, for phones
//   court/<x>_props_small.glb   a room's props with half-size textures, for phones
//   court/<room>.json           gains files.lightmapSmall (and propsSmall)
// The full lightmaps and the rooms themselves stay byte-for-byte the same.
//
//   node tools/repack.mjs                   every person and room
//   node tools/repack.mjs provincial crake  just these (a room's name covers its props)
//   node tools/repack.mjs --small-only      only (re)make the phone copies
//                                          (and put on new patches, if any)
//
// The lightmap is read back from its KTX2 with three.js's own Basis
// transcoder (public/basis/), so the half-size copy starts from what players
// see now. UASTC at quality 2 is close to the original picture, and halving
// averages away what little it lost.
import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize, meshopt } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { addPatches, decodeKTX2, encodeLightmap, halfLightmap, halveKTX2Textures, halveTextures, hasSmall } from './pack-lib.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = path.join(ROOT, 'public/proof');

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

const args = process.argv.slice(2);
const smallOnly = args.includes('--small-only');
const only = new Set(args.filter((a) => !a.startsWith('--')));
const wanted = (name) => only.size === 0 || only.has(name);

const written = [];
const propsDone = new Set();

for (const f of (await readdir(path.join(OUT, 'court'))).filter((f) => f.endsWith('.json'))) {
  const name = f.slice(0, -5);
  if (!wanted(name)) continue;
  const file = path.join(OUT, 'court', f);
  const manifest = JSON.parse(await readFile(file, 'utf8'));
  if (!manifest.baked || !manifest.files?.lightmap) continue;
  const full = await decodeKTX2(await readFile(path.join(OUT, 'court', manifest.files.lightmap)));
  const small = `${name}_lightmap_small.ktx2`;
  await writeFile(path.join(OUT, 'court', small), await encodeLightmap(await halfLightmap(full)));
  manifest.files = { ...manifest.files, lightmapSmall: small };
  // Several rooms share an office's props (the Crown offices, chambers).
  if (manifest.files.props) {
    const props = manifest.files.props;
    manifest.files.propsSmall = props.replace(/\.glb$/, '_small.glb');
    if (!propsDone.has(props)) {
      propsDone.add(props);
      const doc = await io.read(path.join(OUT, 'court', props));
      await halveKTX2Textures(doc);
      await io.write(path.join(OUT, 'court', manifest.files.propsSmall), doc);
      written.push(`court/${manifest.files.propsSmall}`);
    }
  }
  await writeFile(file, JSON.stringify(manifest, null, 2) + '\n');
  written.push(`court/${small}`);
}

for (const f of (await readdir(path.join(OUT, 'people'))).filter((f) => f.endsWith('.json') && f !== 'cast.json')) {
  const id = f.slice(0, -5);
  if (!wanted(id)) continue;
  const file = path.join(OUT, 'people', f);
  const manifest = JSON.parse(await readFile(file, 'utf8'));
  if (!manifest.glb) continue;
  const doc = await io.read(path.join(OUT, 'people', manifest.glb));
  const patched = await addPatches(id, doc);
  if (!smallOnly) {
    // Back to plain numbers first: meshopt's filters work on unquantized
    // normals and clips, and "high" quantizes everything again itself.
    await doc.transform(dequantize(), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  }
  if (!smallOnly || patched) {
    await io.write(path.join(OUT, 'people', manifest.glb), doc);
    written.push(`people/${manifest.glb}`);
  }
  if (!hasSmall(id)) continue;
  await halveTextures(doc);
  const small = `${id}_small.glb`;
  await io.write(path.join(OUT, 'people', small), doc);
  // Added as a line after "glb", so the rest of the file (as the art build
  // wrote it, 1.0 and all) stays as it was.
  const text = await readFile(file, 'utf8');
  if (!manifest.small) await writeFile(file, text.replace(/^(\s*)"glb": (".*?"),$/m, `$1"glb": $2,\n$1"small": "${small}",`));
  written.push(`people/${small}`);
}

for (const f of written) console.log(`[repack] ${f}: ${((await stat(path.join(OUT, f))).size / 1024).toFixed(0)} KB`);
