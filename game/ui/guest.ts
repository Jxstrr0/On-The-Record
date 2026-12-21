// Who comes into the office to talk, and what the 3D set needs to show them:
// their body and clothes (the same as in court, game/casting.ts), and each
// line's voice and word timings. The set (scene.ts) seats them; the case
// screens (play.ts) say which scenes happen in the office ("inOffice" in the
// case file).

import { dressed, type Casting } from '../casting.ts';
import { voiceKey } from '../voice/lines.ts';
import { playTake, preset, primeVoice, recordedTakes, stopVoice, voiceSrc } from '../voice/player.ts';
import { loadWords, wordsOf } from '../voice/timings.ts';
import type { CaseFile } from '../rules/types.ts';

type Guest = import('../render/office.ts').Guest;
type VisitorLine = import('../render/visitor.ts').VisitorLine;

type Lists = { people: Set<string>; casting: Casting };
let lists: Promise<Lists> | null = null;

/** Who has a 3D person (cast.json), and who plays everyone else from the
 *  shared pool (casting.json; without it they just aren't shown). Fetched once. */
export function peopleLists(): Promise<Lists> {
  const get = <T>(file: string): Promise<T> => fetch(`${import.meta.env.BASE_URL}proof/people/${file}.json`).then((r) => r.json() as Promise<T>);
  // offline just now: go without, and ask again next time
  const again = () => (lists = null);
  lists ??= Promise.all([
    get<{ people: { id: string }[] }>('cast'),
    get<Casting>('casting').catch(() => {
      again();
      return {} as Casting;
    }),
  ])
    .then(([cast, casting]) => ({ people: new Set(cast.people.map((p) => p.id)), casting }))
    .catch((e: unknown) => {
      again();
      throw e;
    });
  return lists;
}

/** The 3D person for someone in the case, or null when there's nobody to show. */
export async function guestFor(castId: string): Promise<Guest | null> {
  try {
    const { people, casting } = await peopleLists();
    const body = dressed(castId, people, casting);
    return people.has(body.person) ? { castId, ...body } : null;
  } catch {
    return null;
  }
}

/**
 * Line `at` of a scene as the visitor lives it. While you're the one talking,
 * they already wear the feeling of the answer they're about to give: that's
 * how a question can land badly before they've said a word.
 */
export function visitorLine(c: CaseFile, ids: readonly string[], at: number, visitor: string): VisitorLine | null {
  const lines = ids.map((id) => c.lines.find((l) => l.id === id));
  const l = lines[at];
  if (!l) return null;
  const mine = l.speaker === visitor;
  const answer = mine ? l : lines.slice(at + 1).find((x) => x?.speaker === visitor);
  return {
    mine,
    text: l.text,
    ...(answer?.emotion ? { emotion: answer.emotion } : {}),
    ...(mine && l.tell ? { tell: true } : {}),
    ...(at === ids.length - 1 ? { last: true } : {}),
  };
}

/** Fetch a scene's voices and word timings before it starts, so each line begins on its cue. */
export function primeOffice(c: CaseFile, ids: readonly string[]): void {
  const keys = ids.flatMap((id) => {
    const l = c.lines.find((x) => x.id === id);
    return l ? [voiceKey(l.id, l.speaker, c.counsel.player, preset())] : [];
  });
  void loadWords(keys).then(() => primeVoice(keys));
}

/** Bumped by every line, so one whose timings arrive late isn't said over the next. */
let turn = 0;

/** Say line `at` in the office: the visitor's own mouth and voice, or anyone else's recording while the visitor listens. */
export async function sayInOffice(c: CaseFile, ids: readonly string[], at: number, visitor: string, talk: (l: VisitorLine) => void): Promise<void> {
  const mine = ++turn;
  stopVoice();
  const line = visitorLine(c, ids, at, visitor);
  const l = c.lines.find((x) => x.id === ids[at]);
  if (!line || !l) return;
  const key = voiceKey(l.id, l.speaker, c.counsel.player, preset());
  await loadWords([key]);
  if (mine !== turn) return;
  // with voices off (or no recording) the mouth still follows the words, silently
  const words = wordsOf(key);
  const take = recordedTakes(key).includes(key);
  if (line.mine) talk({ ...line, ...(words ? { words } : {}), ...(words && take ? { audio: voiceSrc(key) } : {}) });
  else {
    talk(line);
    if (take) playTake(key);
  }
}

/** The scene is over, or left: nobody says anything more. */
export function hushOffice(): void {
  turn++;
  stopVoice();
}
