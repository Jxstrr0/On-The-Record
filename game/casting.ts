// Who in a case needs a 3D body from the shared pool, and how a casting
// entry dresses that body. Pure: no DOM, no three.js, so the casting tool
// (tools/casting.ts), the tests and the court all use the same rules.
//
// The recurring cast (judges, counsel, colleagues) have their own people in
// art/people/cast.json. Everyone else who appears in court (witnesses, the
// accused, a civil client) borrows a body from the pool ("pool" entries in
// cast.json) through art/people/casting.json, with their own clothes and
// hair colours so a body reads as a different person in each case.
import type { CaseFile } from './rules/types.ts';
import type { Look } from './render/person.ts';

/** One character's casting: their body from the pool and how it's dressed.
 *  Colours are #rrggbb; a missing colour keeps the body's own. */
export interface CastingEntry {
  sex: 'f' | 'm';
  /** age if the case gives one, else a rough bracket's middle */
  age?: number;
  body: string;
  /** shirt, jacket or top */
  top?: string;
  /** trousers, skirt or jeans */
  bottom?: string;
  hair?: string;
}

export type Casting = Record<string, CastingEntry>;

/** One seat in a jury box: a juror ("juror" entries in cast.json, lighter
 *  copies of pool bodies) in their own colours (art/people/juries.json). */
export interface JurySeat {
  body: string;
  top?: string;
  bottom?: string;
  hair?: string;
}

/** Each jury case's twelve, in seat order (juror1 to juror12), by case id. */
export type Juries = Record<string, JurySeat[]>;

/** A spectator in the public gallery: a juror body (the same light copies)
 *  in their own colours, on the room's gallery place `seat` (mark
 *  "gallery<seat>"), as art/people/gallery.json lists them. */
export interface GallerySeat extends JurySeat {
  seat: number;
}

/** Each case's spectators, by case id. */
export type Gallery = Record<string, GallerySeat[]>;

/** The accused (criminal) or the player's client (civil) who sits in court:
 *  named "the accused" on the Crown path, "your client" on the defence path,
 *  "the defendant" in some civil files. */
export function partyInCourt(c: CaseFile, taken: (id: string) => boolean = () => false): { id: string; civil: boolean } | null {
  const free = (m: { id: string }) => !taken(m.id);
  if (c.kind === 'civil') {
    const client = c.cast.find((m) => /\byour client\b|^the defendant\b/i.test(m.role) && free(m));
    return client ? { id: client.id, civil: true } : null;
  }
  const accused = c.cast.find((m) => /\baccused\b/i.test(m.role) && free(m)) ?? c.cast.find((m) => /^your client\b/i.test(m.role) && free(m));
  return accused ? { id: accused.id, civil: false } : null;
}

/** The visitor in a scene: the first person who speaks and isn't the player. */
export function visitorIn(c: CaseFile, ids: readonly string[]): string | null {
  for (const id of ids) {
    const who = c.lines.find((l) => l.id === id)?.speaker;
    if (who && who !== c.counsel.player) return who;
  }
  return null;
}

/** Everyone in a case who's seen in 3D and isn't counsel or the bench: each
 *  witness, the accused or client, and whoever comes into the office to talk. */
export function courtParties(c: CaseFile): string[] {
  const bench = new Set([c.judge.id, c.counsel.player, c.counsel.opponent, 'player']);
  const ids = c.witnesses.map((w) => w.id).filter((id) => !bench.has(id));
  const party = partyInCourt(c, (id) => bench.has(id));
  if (party && !ids.includes(party.id)) ids.push(party.id);
  for (const s of [c.intake, ...c.investigation.leads]) {
    const who = s.inOffice ? visitorIn(c, s.lines ?? []) : null;
    if (who && !bench.has(who) && !ids.includes(who)) ids.push(who);
  }
  return ids;
}

/** The 3D person who plays a character, and how they're dressed: their own
 *  person as they are, or a pool body in the character's colours and with
 *  their own mix of its identity shapes (`face`). */
export function dressed(id: string, people: Set<string>, casting: Casting): { person: string; look?: Look } {
  const pool = casting[id];
  if (people.has(id) || !pool) return { person: id };
  return { person: pool.body, look: { top: pool.top, bottom: pool.bottom, hair: pool.hair, face: id } };
}

/** The body a character is played by: their own person if they have one,
 *  else their pool body, else nobody (null). */
export function bodyFor(id: string, people: Set<string>, casting: Casting): string | null {
  const { person } = dressed(id, people, casting);
  return people.has(person) ? person : null;
}
