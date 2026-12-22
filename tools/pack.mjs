#!/usr/bin/env node
// Packs the Blender exports in art/out/tmp/raw/ into small files for the game
// in public/proof/:
//   court/corner.glb            meshopt-compressed, surface textures as KTX2 (ETC1S)
//   court/corner_lightmap.ktx2  the baked light, KTX2 (UASTC + Zstd)
//   court/corner_lightmap_small.ktx2  the same at half size, for phones
//   court/<room>_props_small.glb      a room's props with half-size textures, for phones
//   people/<id>.glb             meshopt-compressed, face shapes stored sparse
//   people/<id>_small.glb       the same with half-size textures, for phones
//   people/cast.json            who the 3D test can show (from art/people/cast.json)
// KTX2 textures stay compressed on the phone's GPU (about a sixth of the
// memory of a JPEG or PNG once decoded). Run after the art scripts:
//   node tools/pack.mjs                     everything in art/out/tmp/raw/
//   node tools/pack.mjs provincial dupuis   just these rooms or people
// (Packing only what changed keeps the other files byte-for-byte the same.)
// The files already packed can be squeezed again without Blender's raw
// exports: tools/repack.mjs.
import { copyFile, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRTextureBasisu } from '@gltf-transform/extensions';
import { dedup, meshopt, prune, quantize, simplify, sparse, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { encodeToKTX2 } from 'ktx2-encoder';
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';
import { addPatches, encodeLightmap, halfLightmap, halveKTX2Textures, halveTextures, hasSmall, quiet } from './pack-lib.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const RAW = path.join(ROOT, 'art/out/tmp/raw');
const OUT = path.join(ROOT, 'public/proof');

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

function decodeImage(buffer) {
  const b = Buffer.from(buffer);
  if (b[0] === 0x89 && b[1] === 0x50) {
    const png = PNG.sync.read(b);
    return { data: new Uint8Array(png.data), width: png.width, height: png.height };
  }
  const img = jpeg.decode(b, { useTArray: true, formatAsRGBA: true, maxMemoryUsageInMB: 1024 });
  return { data: new Uint8Array(img.data), width: img.width, height: img.height };
}

/** Every texture in a document to KTX2 (ETC1S). Colour maps are sRGB;
 *  normal and roughness maps are data, so they skip the sRGB curve. */
async function toKTX2(doc) {
  const textures = doc.getRoot().listTextures();
  if (!textures.length) return;
  doc.createExtension(KHRTextureBasisu).setRequired(true);
  const data = new Set();
  for (const m of doc.getRoot().listMaterials()) {
    for (const t of [m.getNormalTexture(), m.getMetallicRoughnessTexture(), m.getOcclusionTexture()]) if (t) data.add(t);
  }
  for (const tex of textures) {
    // KTX2 stores pictures in 4x4 blocks; a size that isn't a multiple of
    // four can't go to the GPU and draws black on phones.
    const size = tex.getSize();
    if (size && (size[0] % 4 || size[1] % 4)) throw new Error(`${tex.getName()}: ${size[0]}x${size[1]} isn't a multiple of 4; make the picture a multiple-of-four size`);
    const colour = !data.has(tex);
    const ktx2 = await quiet(() =>
      encodeToKTX2(new Uint8Array(tex.getImage()), {
        isUASTC: false,
        qualityLevel: 200,
        compressionLevel: 2,
        needSupercompression: true,
        isPerceptual: colour,
        isSetKTX2SRGBTransferFunc: colour,
        generateMipmap: true,
        imageDecoder: decodeImage,
      }),
    );
    tex.setImage(ktx2).setMimeType('image/ktx2');
  }
}

/** Props that sit in a room (chairs, papers): lit live by the game.
 *  Positions stay full floats. A room's props are joined into one mesh that
 *  spans the whole room, so 14-bit positions would snap every point to a
 *  half-millimetre grid: a notepad's sheets then sink into each other and
 *  into the table and flicker as a black-and-white smear (December 2026). */
async function packProps(name) {
  const doc = await io.read(path.join(RAW, 'court', `${name}.glb`));
  await doc.transform(
    dedup(),
    prune({ keepExtras: true }),
    quantize({ pattern: /^(?!POSITION$)/ }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  );
  await toKTX2(doc);
  await io.write(path.join(OUT, 'court', `${name}.glb`), doc);
  // The phone copy: the same props with half-size textures.
  await halveKTX2Textures(doc);
  await io.write(path.join(OUT, 'court', `${name}_small.glb`), doc);
  return [`court/${name}.glb`, `court/${name}_small.glb`];
}

async function packRoom(name) {
  const doc = await io.read(path.join(RAW, 'court', `${name}.glb`));
  await doc.transform(
    dedup(),
    // keepAttributes: the lightmap's uv1 isn't referenced by any glTF texture.
    prune({ keepExtras: true, keepAttributes: true }),
    // 14-bit texture coordinates keep the lightmap islands crisp.
    quantize({ quantizeTexcoord: 14, quantizePosition: 14 }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  );
  await toKTX2(doc);
  await io.write(path.join(OUT, 'court', `${name}.glb`), doc);

  const manifest = JSON.parse(await readFile(path.join(RAW, 'court', `${name}.json`), 'utf8'));
  if (!manifest.baked) throw new Error(`${name} has no baked light yet: run its script without --no-bake first`);
  const png = await readFile(path.join(RAW, 'court', `${name}_lightmap.png`));
  await writeFile(path.join(OUT, 'court', `${name}_lightmap.ktx2`), await encodeLightmap(png));
  // Phones load the half-size copy (tools/pack-lib.mjs).
  await writeFile(path.join(OUT, 'court', `${name}_lightmap_small.ktx2`), await encodeLightmap(await halfLightmap(png)));

  manifest.files = { ...manifest.files, glb: `${name}.glb`, lightmap: `${name}_lightmap.ktx2`, lightmapSmall: `${name}_lightmap_small.ktx2` };
  // The props' phone copy (packProps); a Crown office uses its office's.
  if (manifest.files.props) manifest.files.propsSmall = manifest.files.props.replace(/\.glb$/, '_small.glb');
  await writeFile(path.join(OUT, 'court', `${name}.json`), JSON.stringify(manifest, null, 2) + '\n');
  return [`court/${name}.glb`, `court/${name}_lightmap.ktx2`, `court/${name}_lightmap_small.ktx2`];
}

/** A juror (a background person) seen from across the room needs no more
 *  than about this many vertices; a MakeHuman body has three times as many. */
const BACKGROUND_VERTICES = 12000;

async function packPerson(id) {
  const doc = await io.read(path.join(RAW, 'people', `${id}.glb`));
  const raw = JSON.parse(await readFile(path.join(RAW, 'people', `${id}.json`), 'utf8'));
  const vertices = doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives()).reduce((n, p) => n + p.getAttribute('POSITION').getCount(), 0);
  const lighter = raw.background && vertices > BACKGROUND_VERTICES
    ? [weld(), simplify({ simplifier: MeshoptSimplifier, ratio: BACKGROUND_VERTICES / vertices, error: 0.004 })]
    : [];
  await doc.transform(
    dedup(),
    prune({ keepExtras: true }),
    ...lighter,
    // Face shapes move only the face: store just the vertices that move.
    sparse({ ratio: 1 / 3 }),
    // "high" quantizes like quantize() and adds meshopt's filters: normals
    // as octahedral 8-bit, the clips' rotations as packed quaternions. A
    // person comes out about a quarter smaller and looks the same (6 Dec 2026).
    meshopt({ encoder: MeshoptEncoder, level: 'high' }),
  );
  await addPatches(id, doc);
  await io.write(path.join(OUT, 'people', `${id}.glb`), doc);
  // The phone copy: the same person with half-size textures. Not for a
  // player look: the look picker shows it up close (tools/pack-lib.mjs).
  const small = hasSmall(id) ? `${id}_small.glb` : undefined;
  if (small) {
    await halveTextures(doc);
    await io.write(path.join(OUT, 'people', small), doc);
  }
  await writeFile(path.join(OUT, 'people', `${id}.json`), JSON.stringify({ ...raw, ...(small ? { small } : {}) }, null, 2) + '\n');
  // A pool body's clothes and hair mask (art/people/looks.py), or a player
  // look's scalp and beard mask (makehuman.py player_looks), as it is.
  // MakeHuman pool bodies need no mask.
  const extra = raw.looks?.mask ?? raw.looks?.player?.scalp;
  const files = [`people/${id}.glb`, ...(small ? [`people/${small}`] : []), `people/${id}.json`];
  if (!extra) return files;
  await copyFile(path.join(RAW, 'people', extra), path.join(OUT, 'people', extra));
  return [...files, `people/${extra}`];
}

const only = new Set(process.argv.slice(2));
const wanted = (name) => only.size === 0 || only.has(name) || only.has(name.replace(/_props$/, ''));
const written = [];
for (const f of (await readdir(path.join(RAW, 'court')).catch(() => [])).filter((f) => wanted(f.replace(/\.glb$/, '')))) {
  if (f.endsWith('_props.glb')) written.push(...(await packProps(f.slice(0, -4))));
  else if (f.endsWith('.glb')) written.push(...(await packRoom(f.slice(0, -4))));
}
for (const f of (await readdir(path.join(RAW, 'people')).catch(() => [])).filter((f) => wanted(f.replace(/\.glb$/, '')))) {
  if (f.endsWith('.glb')) written.push(...(await packPerson(f.slice(0, -4))));
}
// The cast list the 3D test offers (who, role, a line to try), without the
// build-only fields.
const castFile = path.join(ROOT, 'art/people/cast.json');
const packed = new Set(await readdir(path.join(OUT, 'people')).catch(() => []));
const cast = JSON.parse(await readFile(castFile, 'utf8')).people
  .filter((p) => packed.has(`${p.id}.glb`))
  .map(({ id, name, role, line }) => ({ id, name, role, line }));
if (cast.length) {
  await writeFile(path.join(OUT, 'people', 'cast.json'), JSON.stringify({ people: cast }, null, 2) + '\n');
  written.push('people/cast.json');
}
for (const f of written) console.log(`[pack] ${f}: ${((await stat(path.join(OUT, f))).size / 1024).toFixed(0)} KB`);
