// The sound mix: every effect, room tone and piece of music the game plays,
// with how loud each sits against the others. The files themselves are
// levelled to the same loudness by kind (art/sound/prep.mjs: effects at
// -20 LUFS, room tones at -30, music at -18), so these numbers are only the
// balance between them, from 0 to 1. The Sound effects and Music sliders in
// Settings scale everything on top. Cue sheet: art/sound/cues.json.

export const SOUND_HOST = 'https://assets.longlight.games/ontherecord/sound/';

/** One-shot effects. */
export const SHOTS = {
  'shot.gavel': 0.9,
  'shot.gavel2': 0.9,
  'shot.allrise': 0.75,
  'shot.door.open': 0.6,
  'shot.door.close': 0.6,
  'shot.file.open': 0.55,
  'shot.page': 0.45,
  'shot.papers': 0.5,
  'shot.stamp': 0.8,
  'shot.pen': 0.45,
  'shot.chair': 0.45,
  'shot.steps.wood': 0.5,
  'shot.steps.marble': 0.5,
  'shot.gasp': 0.55,
  'shot.murmur': 0.55,
  'shot.jury': 0.55,
  'shot.phone': 0.5,
  'shot.knock': 0.65,
  'shot.sustained': 0.45,
  'shot.overruled': 0.45,
  'shot.tap': 0.25,
  'shot.card': 0.35,
  'shot.exhibit': 0.55,
  'shot.frame': 0.6,
  'shot.applause': 0.65,
  // The public gallery (King's Bench and Provincial Court; the appeal court has none).
  'shot.gallery.hush': 0.45,
  'shot.gallery.stir': 0.4,
  'shot.gallery.whisper': 0.35,
  'shot.gallery.gasp.small': 0.5,
  'shot.gallery.sob': 0.45,
  'shot.gallery.outburst': 0.55,
  'shot.gallery.leave': 0.45,
  'shot.verdict.relief': 0.55,
  'shot.verdict.shock': 0.6,
  'shot.verdict.split': 0.5,
} as const;

/** Room tones and weather, looped under everything. */
export const LOOPS = {
  'room.provincial': 0.7,
  'room.kingsbench': 0.7,
  'room.appeal': 0.7,
  'room.gallery': 0.45,
  'room.gallery.full': 0.45,
  'room.gallery.tense': 0.4,
  'room.office': 0.6,
  'room.tower': 0.6,
  'room.suite': 0.6,
  // Indistinct talk and phones through the office walls, under the room tone.
  'room.office.talk': 0.3,
  'room.tower.talk': 0.25,
  'room.suite.talk': 0.3,
  'weather.city': 0.35,
  'weather.rain': 0.4,
  'weather.wind': 0.35,
} as const;

/** Music: beds sit under the talk, stings and scenes come forward. */
export const MUSIC = {
  'music.theme': 0.7,
  'music.stage1': 0.5,
  'music.stage2': 0.5,
  'music.stage3': 0.5,
  'music.stage4': 0.5,
  'music.trial.low': 0.42,
  'music.trial.mid': 0.42,
  'music.trial.high': 0.42,
  'music.verdict.win': 0.9,
  'music.verdict.loss': 0.9,
  'music.verdict.partial': 0.9,
  'music.promotion.2': 0.85,
  'music.promotion.3': 0.85,
  'music.promotion.4': 0.85,
  'music.ending.managing': 0.85,
  'music.ending.named': 0.85,
  'music.ending.founder': 0.85,
  'music.credits': 0.8,
  'music.bench': 0.5,
} as const;

export type ShotId = keyof typeof SHOTS;
export type LoopId = keyof typeof LOOPS;
export type MusicId = keyof typeof MUSIC;

/** How long a music bed rests in silence before it plays again, in seconds. */
export const REST_SECS = { scene: 40, trial: 3 } as const;

/**
 * The room tone for a courtroom (game/ui/court-stage.ts courtRoom), with the
 * public gallery where there is one: fuller in King's Bench, and holding its
 * breath (`tense`) through closings and the verdict.
 */
export function courtLoops(room: string, gallery: boolean, tense = false): LoopId[] {
  const tone: LoopId = room === 'appeal' ? 'room.appeal' : room === 'kingsbench' ? 'room.kingsbench' : 'room.provincial';
  const crowd: LoopId = tense ? 'room.gallery.tense' : room === 'kingsbench' ? 'room.gallery.full' : 'room.gallery';
  return gallery ? [tone, crowd] : [tone];
}

/** The room tone, the office's background talk and the weather on the glass for an office room (game/ui/office-screen.ts officeRoom). */
export function officeLoops(room: string, weather: 'city' | 'rain' | 'wind'): LoopId[] {
  const tone = room === 'office4' ? 'room.suite' : room.startsWith('office3') ? 'room.tower' : 'room.office';
  return [tone, `${tone}.talk`, `weather.${weather}`];
}

/** Each stage's theme for the office and the case work. */
export function stageMusic(stage: number): MusicId {
  return stage >= 4 ? 'music.stage4' : stage === 3 ? 'music.stage3' : stage === 2 ? 'music.stage2' : 'music.stage1';
}

/**
 * The weather on the office glass for a day: Carrow's winters (November to
 * March) are wind, the rest of the year is the city, with rain one day in
 * four. The same all day, so it doesn't change between screens.
 */
export function weatherOn(d: Date): 'city' | 'rain' | 'wind' {
  const m = d.getMonth();
  if (m >= 10 || m <= 2) return 'wind';
  const day = Math.floor(d.getTime() / 86_400_000);
  return (day * 2654435761) % 4 === 0 ? 'rain' : 'city';
}
