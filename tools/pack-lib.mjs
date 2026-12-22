// Shared by tools/pack.mjs (packing fresh Blender exports) and
// tools/repack.mjs (re-packing the files already in public/proof/):
// the lightmap encoder and the smaller copies phones download.
//
// Phones get "small" copies (game/settings.ts lighterFiles): a room's baked
// light at half size (1024 instead of 2048), and each person with their
// textures at half size (1024 → 512, never below 256), except a player look
// (hasSmall), and each room's props (chairs, papers) with half-size
// textures. A phone screen shows
// a face or a wall at far fewer pixels than the full textures hold, so the
// halves look the same there, and a trial downloads about half as much.
import { existsSync } from 'node:fs';
import { copyFile, mkdtemp, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { encodeToKTX2 } from 'ktx2-encoder';

const ROOT = new URL('..', import.meta.url).pathname;

/** The Basis encoder prints every mip level; keep the log readable. */
export async function quiet(fn) {
  const write = process.stdout.write;
  process.stdout.write = () => true;
  try {
    return await fn();
  } finally {
    process.stdout.write = write;
  }
}

/** Any PNG, JPEG or WebP to raw RGBA, for the KTX2 encoder. */
export async function decodeImage(buffer) {
  const { data, info } = await sharp(Buffer.from(buffer)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data: new Uint8Array(data), width: info.width, height: info.height };
}

/** A baked lightmap (PNG bytes) to KTX2: UASTC + Zstd, so the smooth light
 *  keeps its gradients (ETC1S bands them). */
export function encodeLightmap(png) {
  return quiet(() =>
    encodeToKTX2(new Uint8Array(png), {
      isUASTC: true,
      uastcLDRQualityLevel: 2,
      needSupercompression: true,
      isPerceptual: true,
      isSetKTX2SRGBTransferFunc: true,
      generateMipmap: true,
      // Lightmaps are smooth, so rate-distortion tuning costs little and halves the size.
      enableRDO: true,
      rdoQualityLevel: 1,
      imageDecoder: decodeImage,
    }),
  );
}

/** The phone copy of a lightmap: half the width and height (a quarter of
 *  the pixels), from the full-size picture, as PNG bytes. `input` is PNG
 *  bytes or { data, width, height } raw RGBA. */
export async function halfLightmap(input) {
  const img = input instanceof Uint8Array || Buffer.isBuffer(input)
    ? sharp(Buffer.from(input))
    : sharp(Buffer.from(input.data), { raw: { width: input.width, height: input.height, channels: 4 } });
  const { width, height } = input.width ? input : await img.metadata();
  return img.resize(Math.round(width / 2), Math.round(height / 2), { kernel: 'lanczos3' }).png().toBuffer();
}

/** Whether a person (by id) gets a phone copy. A player look (player_a to
 *  player_m, game/looks.ts PLAYER_LOOKS) doesn't: the look picker shows it
 *  up close, filling a phone's screen, where half-size textures lose a
 *  suit's pinstripes (checked 6 Dec 2026). It's one or two people a trial
 *  (the player, and opposing counsel in a player look), so keeping them
 *  sharp costs little. */
export function hasSmall(id) {
  return !id.startsWith('player_');
}

/** Lay a person's own cloth patches (art/people/patches/<id>.png, drawn by
 *  tools/patches.mjs) over their body texture, in place: Constable Reyes's
 *  body came with a real country's flag and police badge. The texture is
 *  marked, so packing again doesn't squeeze it twice. True if it changed. */
export async function addPatches(id, doc) {
  const patches = path.join(ROOT, 'art/people/patches', `${id}.png`);
  if (!existsSync(patches)) return false;
  const tex = doc.getRoot().listTextures().find((t) => /_body_color/.test(t.getName()));
  if (!tex) throw new Error(`${id} has patches but no body colour texture`);
  const bytes = await readFile(patches);
  const mark = createHash('sha1').update(bytes).digest('hex').slice(0, 8);
  if (tex.getExtras().patches === mark) return false;
  const [width, height] = tex.getSize();
  const out = await sharp(Buffer.from(tex.getImage()))
    .composite([{ input: await sharp(bytes).resize(width, height).png().toBuffer() }])
    .webp({ quality: 90, effort: 6 })
    .toBuffer();
  tex.setImage(new Uint8Array(out)).setMimeType('image/webp').setExtras({ ...tex.getExtras(), patches: mark });
  return true;
}

/** Textures this size or smaller stay as they are in the phone copy. */
const SMALLEST = 256;

/** Halve every texture in a person's glTF document (in place) for the phone
 *  copy. Pictures stay WebP (EXT_texture_webp), at the quality the art
 *  build uses, alpha and all (hair cards and lashes need it). */
export async function halveTextures(doc) {
  for (const tex of doc.getRoot().listTextures()) {
    const size = tex.getSize();
    if (!size || Math.max(size[0], size[1]) <= SMALLEST) continue;
    const [w, h] = size.map((n) => Math.max(SMALLEST / 2, Math.round(n / 2)));
    const out = await sharp(Buffer.from(tex.getImage()))
      .resize(w, h, { kernel: 'lanczos3' })
      .webp({ quality: 80, alphaQuality: 100, effort: 6 })
      .toBuffer();
    tex.setImage(new Uint8Array(out)).setMimeType('image/webp');
  }
}

let basisModule = null;

/** three.js's Basis transcoder (public/basis/), loaded in Node, to read a
 *  KTX2 back to pixels. The package is an ES module ("type": "module"), so
 *  the transcoder's CommonJS wrapper is copied out under a .cjs name first. */
export async function loadBasis() {
  if (basisModule) return basisModule;
  const dir = await mkdtemp(path.join(os.tmpdir(), 'otr-basis-'));
  const js = path.join(dir, 'basis_transcoder.cjs');
  await copyFile(path.join(ROOT, 'public/basis/basis_transcoder.js'), js);
  const BASIS = createRequire(import.meta.url)(js);
  basisModule = await BASIS({ wasmBinary: await readFile(path.join(ROOT, 'public/basis/basis_transcoder.wasm')) });
  basisModule.initializeBasis();
  return basisModule;
}

/** A KTX2 file's top level as raw RGBA ({ data, width, height }). */
export async function decodeKTX2(bytes) {
  const mod = await loadBasis();
  const RGBA32 = 13; // Basis transcoder_texture_format cTFRGBA32
  const file = new mod.KTX2File(new Uint8Array(bytes));
  try {
    if (!file.isValid()) throw new Error('not a KTX2 file');
    const width = file.getWidth();
    const height = file.getHeight();
    if (!file.startTranscoding()) throw new Error('could not start transcoding');
    const data = new Uint8Array(file.getImageTranscodedSizeInBytes(0, 0, 0, RGBA32));
    if (!file.transcodeImage(data, 0, 0, 0, RGBA32, 0, -1, -1)) throw new Error('could not transcode');
    return { data, width, height };
  } finally {
    file.close();
    file.delete();
  }
}

/** Surface textures as KTX2 (ETC1S), the way tools/pack.mjs makes them:
 *  colour maps sRGB, normal and roughness maps as data. */
export function encodeSurface(png, colour) {
  return quiet(() =>
    encodeToKTX2(new Uint8Array(png), {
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
}

/** The textures a document uses as data (normal, roughness/metal, occlusion), not colour. */
export function dataTextures(doc) {
  const data = new Set();
  for (const m of doc.getRoot().listMaterials()) {
    for (const t of [m.getNormalTexture(), m.getMetallicRoughnessTexture(), m.getOcclusionTexture()]) if (t) data.add(t);
  }
  return data;
}

/** Halve every KTX2 texture in a packed props document (in place), for the
 *  phone copy: read back to pixels, halved, encoded again the same way.
 *  Sizes stay multiples of four (KTX2's blocks need it). */
export async function halveKTX2Textures(doc) {
  const data = dataTextures(doc);
  for (const tex of doc.getRoot().listTextures()) {
    if (tex.getMimeType() !== 'image/ktx2') continue;
    const img = await decodeKTX2(tex.getImage());
    if (Math.max(img.width, img.height) <= SMALLEST) continue;
    const fit = (n) => Math.max(4, Math.round(n / 2 / 4) * 4);
    const png = await sharp(Buffer.from(img.data), { raw: { width: img.width, height: img.height, channels: 4 } })
      .resize(fit(img.width), fit(img.height), { kernel: 'lanczos3' })
      .png()
      .toBuffer();
    tex.setImage(await encodeSurface(png, !data.has(tex)));
  }
}
