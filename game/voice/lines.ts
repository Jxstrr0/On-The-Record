// Every voiced line of a case, as the voice pipeline sees it: the case's own
// script lines plus the stock courtroom lines (objections, rulings, "I call
// ...") its cast can say. Pure: no page, no audio. Used by the script sheet
// tool (tools/voice-sheet.ts), the tests, and the game's voice player.
//
// File names: a line's audio is `<line ID>.mp3` on the asset host. The
// player has two voices (one per preset), so a player line has two files,
// `<line ID>.p1.mp3` and `<line ID>.p2.mp3`. Word timings in
// public/voice/timings.json use the same keys (the file name without .mp3).
// A line recorded again is served under a new name: see voiceFile.

import { GROUNDS, STOCK, STOCK_KEY, stockId } from '../rules/stock.ts';
import type { CaseFile, Emotion, Party } from '../rules/types.ts';

/** The player's two voice presets. */
export const PLAYER_PRESETS = ['p1', 'p2'] as const;
export type PlayerPreset = (typeof PLAYER_PRESETS)[number];

/** Where recorded lines live (Kelbo OK'd this host on 3 December 2026). */
export const VOICE_HOST = 'https://assets.longlight.games/ontherecord/voice/';

export interface VoiceLine {
  /** The line ID, as the game emits it. */
  id: string;
  speaker: string;
  text: string;
  emotion?: Emotion;
  /** Where it's heard, for the script sheet: "intake", "cross", "stock", ... */
  scene: string;
}

/**
 * The file name (without .mp3) a recorded key is served under. A line that
 * was recorded again gets a new name, `<key>.r<rev>`, so browsers that kept
 * the old take fetch the new one (the asset host never overwrites a file).
 * `rev` comes from the line's entry in public/voice/timings.json.
 */
export function voiceFile(key: string, rev?: number): string {
  return rev && rev > 1 ? `${key}.r${rev}` : key;
}

/** The file key (name without .mp3) for a line said by a speaker. */
export function voiceKey(lineId: string, speaker: string, playerId: string, preset: PlayerPreset = 'p1'): string {
  return speaker === playerId ? `${lineId}.${preset}` : lineId;
}

/** A file key back to its line ID (drops a player preset suffix). */
export function lineIdOf(key: string): string {
  return key.replace(/\.p[12]$/, '');
}

/** The stock lines this case's cast can say, with the ids the trial emits. */
export function stockLines(c: CaseFile): VoiceLine[] {
  const out: VoiceLine[] = [];
  const add = (speaker: string, key: string, text: string, emotion?: Emotion) =>
    out.push({ id: stockId(speaker, key), speaker, text, scene: 'stock', ...(emotion ? { emotion } : {}) });
  const name = (id: string) => c.cast.find((m) => m.id === id)?.name ?? id;
  const partyName = (p: Party) =>
    p === 'claim' ? (c.kind === 'criminal' ? 'The Crown' : 'The plaintiff') : c.kind === 'criminal' ? 'The defence' : 'The defendant';
  const speakerFor = (p: Party) => (p === c.playerParty ? c.counsel.player : c.counsel.opponent);

  for (const party of ['claim', 'defence'] as Party[]) {
    const who = speakerFor(party);
    for (const g of GROUNDS) add(who, `object.${g}`, STOCK.object(g));
    add(who, 'noFurther', STOCK.noFurther);
    add(who, STOCK_KEY.rest(partyName(party)), STOCK.rested(partyName(party)));
    for (const w of c.witnesses.filter((x) => x.calledBy === party)) {
      add(who, STOCK_KEY.call(w.id), STOCK.callWitness(name(w.id)));
    }
  }
  const judge = c.judge.id;
  add(judge, 'sustained', STOCK.sustained, 'stern');
  add(judge, 'overruled', STOCK.overruled);
  add(judge, 'recess', STOCK.recess);
  add(judge, 'cutOff', STOCK.cutOff, 'angry');
  for (const w of c.witnesses) add(w.id, 'hold', STOCK.hold);
  return out;
}

/** Scene name from a case line ID: "d1-01.cross.becker.01" -> "cross". */
function sceneOf(id: string): string {
  return id.split('.')[1] ?? '';
}

/** Every voiced line of a case: its script, then its stock lines. */
export function caseVoiceLines(c: CaseFile): VoiceLine[] {
  const own: VoiceLine[] = c.lines.map((l) => ({
    id: l.id,
    speaker: l.speaker,
    text: l.text,
    scene: sceneOf(l.id),
    ...(l.emotion ? { emotion: l.emotion } : {}),
  }));
  return [...own, ...stockLines(c)];
}

/**
 * Every file key the given cases can play, with its text: a case line once,
 * a player line once per preset, stock lines once per speaker (shared by
 * every case that speaker is in).
 */
export function voiceTexts(cases: CaseFile[]): Map<string, { text: string; speaker: string }> {
  const out = new Map<string, { text: string; speaker: string }>();
  for (const c of cases) {
    for (const l of caseVoiceLines(c)) {
      const keys = l.speaker === c.counsel.player ? PLAYER_PRESETS.map((p) => voiceKey(l.id, l.speaker, c.counsel.player, p)) : [l.id];
      for (const k of keys) out.set(k, { text: l.text, speaker: l.speaker });
    }
  }
  return out;
}
