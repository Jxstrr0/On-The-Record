#!/usr/bin/env node
// Turns the raw ElevenLabs takes into the files the game loads.
//
//   node art/sound/prep.mjs <raw dir> <out dir>
//
// <raw dir> holds `<cue id>.<take>.mp3` as downloaded; `pick` in cues.json
// names the take to use. Each kind gets its own treatment:
//   shot  - leading silence cut, trailing silence trimmed, a short fade out,
//           gain to -20 LUFS (peak kept under -1 dBFS), mono.
//   loop  - made seamless (the last 2 s crossfade into the start) and gain to
//           -30 LUFS, stereo. The game loops it and sets the level per room.
//   music - loudness to -18 LUFS (two-pass loudnorm), a 2 s fade out, stereo.
// Output: <out dir>/<cue id>.mp3, 44.1 kHz, 128 kbps. Needs ffmpeg on PATH.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [raw, out] = process.argv.slice(2);
if (!raw || !out) {
  console.error('usage: node art/sound/prep.mjs <raw dir> <out dir>');
  process.exit(1);
}
mkdirSync(out, { recursive: true });
const { cues } = JSON.parse(readFileSync(join(here, 'cues.json'), 'utf8'));

const TARGET = { shot: -20, loop: -30, music: -18 };
const ff = (args) => execFileSync('ffmpeg', ['-hide_banner', '-nostats', '-y', ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
/** ffmpeg's report (it writes measurements to stderr). */
const ffErr = (args) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args], { encoding: 'utf8' }).stderr;
const duration = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

/** Integrated loudness (LUFS) and true peak (dBFS) of a file, read from ebur128. */
function measure(f) {
  const s = ffErr(['-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']).split('Summary:').pop();
  const I = Number(/I:\s+(-?[\d.]+) LUFS/.exec(s)?.[1]);
  const P = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(s)?.[1]);
  return { I, P };
}

/** Gain in dB that brings `f` to `target` LUFS without its peak passing -1 dBFS. */
function gainFor(f, target) {
  const { I, P } = measure(f);
  return Math.min(target - I, -1 - P);
}

const enc = ['-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '128k'];
let n = 0;
for (const q of cues) {
  const src = join(raw, `${q.id}.${q.pick ?? 1}.mp3`);
  const dst = join(out, `${q.id}.mp3`);
  if (!existsSync(src)) {
    console.error(`missing ${src}`);
    process.exitCode = 1;
    continue;
  }
  if (q.kind === 'shot') {
    const tmp = join(out, `.${q.id}.wav`);
    // Cut silence at the start and the end (a reversed pass trims the tail).
    ff(['-i', src, '-ac', '1', '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-60dB,areverse', tmp]);
    const d = duration(tmp);
    const g = gainFor(tmp, TARGET.shot);
    const fade = Math.min(0.08, d / 4);
    ff(['-i', tmp, '-af', `volume=${g.toFixed(2)}dB,afade=t=out:st=${(d - fade).toFixed(3)}:d=${fade.toFixed(3)}`, ...enc, dst]);
    execFileSync('rm', ['-f', tmp]);
  } else if (q.kind === 'loop') {
    const x = 2;
    const tmp = join(out, `.${q.id}.wav`);
    // B = [x, end), A = [0, x); B crossfaded into A ends where B began: seamless.
    ff([
      '-i', src, '-i', src,
      '-filter_complex',
      `[0]atrim=start=${x},asetpts=PTS-STARTPTS[b];[1]atrim=end=${x},asetpts=PTS-STARTPTS[a];[b][a]acrossfade=d=${x}:c1=tri:c2=tri[o]`,
      '-map', '[o]', tmp,
    ]);
    const g = gainFor(tmp, TARGET.loop);
    ff(['-i', tmp, '-af', `volume=${g.toFixed(2)}dB`, ...enc, dst]);
    execFileSync('rm', ['-f', tmp]);
  } else {
    const d = duration(src);
    const first = ffErr(['-i', src, '-af', `loudnorm=I=${TARGET.music}:TP=-1.5:LRA=11:print_format=json`, '-f', 'null', '-']);
    const j = JSON.parse(first.slice(first.lastIndexOf('{'), first.lastIndexOf('}') + 1));
    const ln = `loudnorm=I=${TARGET.music}:TP=-1.5:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
    ff(['-i', src, '-af', `${ln},afade=t=out:st=${(d - 2).toFixed(3)}:d=2`, ...enc, dst]);
  }
  const m = measure(dst);
  console.log(`${q.id.padEnd(24)} ${duration(dst).toFixed(1).padStart(6)} s  ${m.I.toFixed(1)} LUFS  peak ${m.P.toFixed(1)}`);
  n++;
}
console.log(`${n} files written to ${out}`);
