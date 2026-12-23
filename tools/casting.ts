// Casting: give every witness, accused and civil client a body from the
// shared pool, with their own clothes and hair colours.
//   node tools/casting.ts            fill in anyone new, keep everyone cast
//   node tools/casting.ts --check    only report (exit 1 on a broken rule)
//   node tools/casting.ts --recast   cast everyone again from scratch
//   node tools/casting.ts --redress  keep every body and seat, choose colours again
//   node tools/casting.ts --faces    cast again anyone on an everyday body
//                                    without identity shapes, so they move to
//                                    a MakeHuman body with a face of their own
// Plain Node (Node 22 runs TypeScript directly).
//
// It also seats each jury: twelve jurors per jury case, from the "juror"
// entries in cast.json (lighter copies of the everyday pool bodies), each in
// their own colours. Writes art/people/juries.json and the game's copy,
// public/proof/people/juries.json. Jury rules (tests/casting.test.ts):
// - twelve per case, five to seven of them women, seated mixed;
// - no juror copies a body a witness or the accused plays in that case;
// - the next jury case on any path seats as few of the same jurors as it can,
//   then every juror is used about as often as the others.
//
// And it fills the public gallery: a few spectators per case on the same
// juror bodies, more in the bigger court (provincial three to five, King's
// Bench six to nine, the Court of Appeal two to four), each on one of the
// room's gallery places (the "gallery<n>" marks in public/proof/court/<room>.json),
// front rows first. Writes art/people/gallery.json and
// public/proof/people/gallery.json. No spectator is on that case's jury or
// copies a body a witness or the accused plays in it, and the cases next to
// it seat other faces where they can.
//
// Reads every case in cases/career/docket.json (in the order a career plays
// them), the pool bodies in art/people/cast.json and art/people/casting.json
// (the hand-checked sex of each character, plus the casting so far). Writes
// art/people/casting.json and the game's copy, public/proof/people/casting.json.
//
// Rules (tests/casting.test.ts checks them too):
// - a body plays someone of the same sex, a child body only a child;
// - never two characters on one body in the same case;
// - a body that also sits in the jury box testifies in a jury trial only
//   when no other body fits (women: Rocketbox has few in everyday clothes);
// - uniforms (police, security, doctors, paramedics, cooks) only for those jobs;
// - someone 58 or older prefers a body whose hair can go grey;
// - fair and red hair only on bodies it suits (the rest get dark shades);
// - repeats are kept apart: a body is avoided in the cases just before and
//   after (the next slot, either file), then spread as evenly as possible.
import { readFileSync, writeFileSync } from 'node:fs';
import { forChair, isShared } from '../game/rules/shared.ts';
import type { CaseFile, SharedCaseFile } from '../game/rules/types.ts';
import { courtParties, type Casting, type CastingEntry, type GallerySeat } from '../game/casting.ts';

type Age = 'child' | 'young' | 'mid' | 'old';
interface PoolBody {
  id: string;
  sex: 'f' | 'm';
  age: Age;
  tags: string[];
  /** a MakeHuman body: its identity shapes give each character on it their
   *  own face (art/people/makehuman.py IDENTITY), so it's preferred */
  faces: boolean;
  /** hair on this body looks natural only in dark shades (or grey) */
  darkHair: boolean;
}
interface CastPerson {
  id: string;
  avatar: string;
  sex: 'f' | 'm';
  background?: boolean;
  /** a juror: the pool body it's a lighter copy of */
  juror?: string;
  pool?: { age: Age; tags?: string[] };
  makehuman?: { race?: { caucasian: number } };
}

const args = new Set(process.argv.slice(2));
const CHECK = args.has('--check');
const RECAST = args.has('--recast');
const FACES = args.has('--faces');
const REDRESS = args.has('--redress');

const castFile = JSON.parse(readFileSync('art/people/cast.json', 'utf8')) as { people: CastPerson[] };
const POOL: PoolBody[] = castFile.people
  .filter((p) => p.pool)
  .map((p) => ({ id: p.id, sex: p.sex, age: p.pool!.age, tags: p.pool!.tags ?? [], faces: !!p.makehuman, darkHair: (p.makehuman?.race?.caucasian ?? 1) <= 0.6 }));
// Bodies whose hair can change colour (the built manifest has a hair
// average; fair hair on fair skin, bald heads and hats can't): an older
// character goes grey, so they prefer these.
const greyable = new Set(
  POOL.filter((b) => {
    try {
      const m = JSON.parse(readFileSync(`public/proof/people/${b.id}.json`, 'utf8')) as { looks?: { lum?: { hair?: number } } };
      return m.looks?.lum?.hair !== undefined;
    } catch {
      return false; // not built yet
    }
  }).map((b) => b.id),
);
const OWN = new Set(castFile.people.filter((p) => !p.pool && !p.background && !p.juror).map((p) => p.id));

const castingPath = 'art/people/casting.json';
const castingFile = JSON.parse(readFileSync(castingPath, 'utf8')) as { about: string; characters: Casting };
const old = castingFile.characters;

// ---- the cases, in the order each path plays them --------------------------

const docket = JSON.parse(readFileSync('cases/career/docket.json', 'utf8')) as {
  paths: Record<string, { stage: number; cases: (string | string[])[] }[]>;
  secondChance: Record<string, string[]>;
};
const files = new Map<string, CaseFile[]>(); // a shared file is one case per chair
function load(id: string): CaseFile[] {
  if (!files.has(id)) {
    const raw = JSON.parse(readFileSync(`cases/${id}/case.json`, 'utf8')) as CaseFile | SharedCaseFile;
    files.set(id, isShared(raw) ? [forChair(raw, 'defence'), forChair(raw, 'crown')] : [raw]);
  }
  return files.get(id)!;
}
/** Each path as a list of groups: the files a player could be in at that
 *  point (both files of a slot, or one second-chance file). */
const sequences: string[][][] = Object.values(docket.paths).map((stages) => {
  const groups: string[][] = [];
  for (const s of stages) {
    for (const entry of s.cases) groups.push(Array.isArray(entry) ? entry : [entry]);
    for (const sc of docket.secondChance[String(s.stage)] ?? []) groups.push([sc]);
  }
  return groups;
});
/** Cases next to each case on any path (the slot before and after). */
const neighbours = new Map<string, Set<string>>();
for (const groups of sequences) {
  groups.forEach((g, i) => {
    for (const id of g) {
      const n = neighbours.get(id) ?? new Set<string>();
      for (const j of [i - 1, i + 1]) for (const other of groups[j] ?? []) n.add(other);
      neighbours.set(id, n);
    }
  });
}
const order = [...new Set(sequences.flat(2))];

// ---- who each character is ---------------------------------------------------

interface Character {
  id: string;
  cases: string[];
  /** the case roles and the voice note, for the age */
  text: string;
  /** the case roles alone, for the job (a voice note says things like
   *  "picked the wrong man at a police car window") */
  roles: string[];
  sex?: 'f' | 'm';
  age?: number;
}
const voices = JSON.parse(readFileSync('cases/voices.json', 'utf8')).characters as Record<string, { direction?: string }>;
const chars = new Map<string, Character>();
const jury = new Set<string>(); // cases tried by a jury
for (const id of order) {
  for (const c of load(id)) {
    if (c.verdictBy === 'jury') jury.add(id);
    for (const pid of courtParties(c)) {
      if (OWN.has(pid)) continue;
      const m = c.cast.find((x) => x.id === pid);
      const ch = chars.get(pid) ?? { id: pid, cases: [], text: '', roles: [] };
      if (!ch.cases.includes(id)) ch.cases.push(id);
      ch.text += `. ${m?.role ?? ''}`;
      if (m?.role) ch.roles.push(m.role);
      chars.set(pid, ch);
    }
  }
}
const DECADES: Record<string, number> = { twenties: 20, thirties: 30, forties: 40, fifties: 50, sixties: 60, seventies: 70, eighties: 80 };
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80 };
const UNITS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
const YOUNG: Record<string, number> = { eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17 };
/** An age from a role or voice note: "your client, 29, roofer", "Twenty-four,
 *  ...", "Sixties.", "eight years old", "retired". */
function ageOf(text: string): number | undefined {
  for (const part of text.split(/(?<=[.;])\s+|\s{2,}/)) {
    // a number standing on its own between commas: "the accused, 52, ..."
    const num = part.match(/(?:^|,)\s*(\d{1,2})\s*(?=[,.;)]|$)/);
    if (num && Number(num[1]) >= 5) return Number(num[1]);
  }
  const t = text.toLowerCase();
  const words = t.match(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty)(?:-(one|two|three|four|five|six|seven|eight|nine))?\b(?=[,.;])/);
  if (words) return TENS[words[1]!]! + (words[2] ? UNITS[words[2]]! : 0);
  const yrs = t.match(/\b(eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen) years old\b/);
  if (yrs) return YOUNG[yrs[1]!];
  const dec = t.match(/\b(early |mid-?|late )?(twenties|thirties|forties|fifties|sixties|seventies|eighties)\b/);
  if (dec) return DECADES[dec[2]!]! + (dec[1]?.startsWith('early') ? 2 : dec[1]?.startsWith('late') ? 8 : 5);
  if (/\bgrand(mother|father|ma|pa)\b|\bgramma\b/.test(t) && !/grandson|granddaughter/.test(t)) return 72;
  if (/\bretired\b/.test(t)) return 66;
  return undefined;
}
for (const ch of chars.values()) {
  ch.text += `. ${voices[ch.id]?.direction ?? ''}`;
  ch.sex = old[ch.id]?.sex;
  ch.age = old[ch.id]?.age ?? ageOf(ch.text);
}

function bracket(age: number | undefined): Age {
  if (age === undefined) return 'mid';
  if (age <= 16) return 'child';
  if (age < 35) return 'young';
  if (age < 56) return 'mid';
  return 'old';
}
const AGES: Age[] = ['child', 'young', 'mid', 'old'];

// Jobs that wear something in court a body's clothes have to match.
const JOBS: [string, RegExp][] = [
  ['police', /\b(police|constable|cst\.|det\.|detective|sergeant|sgt\.|corporal|cpl\.|s\/sgt\.?|lieutenant|lt\.)\b/i],
  ['security', /\b(security guard|night security|loss prevention|correctional officer|animal control|bylaw officer)\b/i],
  ['doctor', /\b(physician|surgeon|neurologist|ophthalmologist|endocrinologist|physiatrist|pediatric|family doctor|pathologist)\b/i],
  ['paramedic', /\b(paramedic|ems)\b/i],
  ['cook', /\b(line cook|cook\b|chef|baker)\b/i],
  ['trades', /\b(mechanic|welder|plumber|electrician|roofer|carpenter|framer|labourer|millwright|pipefitter|farmhand|foreman|heavy-equipment operator|hoist operator)\b/i],
  ['suit', /\b(engineer|expert|accountant|valuator|analyst|consultant|manager|director|executive|president|inspector|investigator|adviser|advisor|professor|scientist|examiner|toxicologist|geneticist|biologist|chemist|auditor|receiver|controller|agent|lending officer|administrator|chair)\b/i],
];
const UNIFORMS = new Set(['police', 'security', 'doctor', 'paramedic', 'cook', 'trades']);
function jobsOf(ch: Character): string[] {
  // a retired officer comes to court in plain clothes
  const jobs = new Set<string>();
  for (const role of ch.roles) {
    const retired = /\bretired\b/i.test(role);
    // the accused and clients dress for court: no overalls in the dock
    const dressedUp = /\b(accused|client|appellant|respondent)\b/i.test(role);
    for (const [tag, re] of JOBS) {
      if (!re.test(role) || (retired && UNIFORMS.has(tag)) || (dressedUp && tag === 'trades')) continue;
      jobs.add(tag);
    }
  }
  return [...jobs];
}

// ---- casting -----------------------------------------------------------------

const out: Casting = {};
const used = new Map<string, Map<string, string>>(); // case -> body -> character
const count = new Map<string, number>();
const missingSex: string[] = [];

function fits(b: PoolBody, ch: Character, jobs: string[]): boolean {
  if (b.sex !== ch.sex) return false;
  if ((b.age === 'child') !== (bracket(ch.age) === 'child')) return false;
  const uniform = b.tags.filter((t) => UNIFORMS.has(t));
  if (uniform.length && !uniform.some((t) => jobs.includes(t))) return false;
  for (const id of ch.cases) {
    const other = used.get(id)?.get(b.id);
    if (other && other !== ch.id) return false;
  }
  return true;
}
function cost(b: PoolBody, ch: Character, jobs: string[]): number {
  let c = 0;
  for (const id of ch.cases) {
    for (const n of neighbours.get(id) ?? []) {
      const other = used.get(n)?.get(b.id);
      if (other && other !== ch.id) c += 100;
    }
  }
  // looking your age matters more than spreading the bodies evenly
  c += 45 * Math.abs(AGES.indexOf(b.age) - AGES.indexOf(bracket(ch.age)));
  const uniformJob = jobs.find((t) => UNIFORMS.has(t));
  if (uniformJob && !b.tags.includes(uniformJob)) c += 30;
  if (b.tags.includes('suit') !== jobs.includes('suit')) c += b.tags.includes('suit') ? 25 : 4;
  if ((ch.age ?? 0) >= 58 && !greyable.has(b.id)) c += 25;
  // a body whose face is the same for everyone on it, only when it fits better
  if (!b.faces) c += 20;
  c += 3 * (count.get(b.id) ?? 0);
  c += hash(`${ch.id}:${b.id}`) % 3; // break ties the same way every run
  return c;
}
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function take(b: PoolBody, ch: Character): void {
  for (const id of ch.cases) {
    const m = used.get(id) ?? new Map<string, string>();
    m.set(b.id, ch.id);
    used.set(id, m);
  }
  count.set(b.id, (count.get(b.id) ?? 0) + 1);
}

// Clothes: muted, believable colours, chosen per character from their id.
const TOPS = ['#2f3e5c', '#6b2b2b', '#4a5a3a', '#8a6a44', '#5b6f82', '#3d3d42', '#7a4e63', '#a88b5a', '#c9c2b4', '#2e5a57', '#8c3f2f', '#566270', '#b5a27a', '#43354f'];
const BOTTOMS = ['#2b3442', '#1f1f24', '#4b4033', '#3a4a5e', '#55504a', '#2a3a2e', '#6a6560', '#33302c'];
const SUITS = ['#26282e', '#1e2433', '#2e2b29', '#3a3d44', '#2a2f3a'];
const HAIR = ['#1c1714', '#2e221a', '#4a3424', '#6b4a2e', '#8a5a33', '#a07a4a', '#c2a06a', '#5a2e1e'];
const DARK_HAIR = HAIR.slice(0, 3);
const FAIR_HAIR = HAIR.slice(3);
const GREY = ['#8e8a84', '#a9a6a0', '#c8c5bf', '#6f6c68'];
function pick<T>(list: T[], key: string): T {
  return list[mix(hash(key)) % list.length]!;
}
/** Stir a hash's bits (murmur3's finish). FNV alone leaves keys that differ
 *  only in their ending (":top", ":bottom") picking in step, so many people
 *  wore the same top, bottom and hair together, two of them in one case. */
function mix(h: number): number {
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}
function dress(ch: Character, b: PoolBody): CastingEntry {
  const e: CastingEntry = { sex: ch.sex!, ...(ch.age !== undefined ? { age: ch.age } : {}), body: b.id };
  const uniform = b.tags.some((t) => UNIFORMS.has(t));
  if (!uniform) {
    if (b.tags.includes('suit')) {
      e.top = e.bottom = pick(SUITS, `${ch.id}:suit`);
    } else {
      e.top = pick(TOPS, `${ch.id}:top`);
      e.bottom = pick(BOTTOMS, `${ch.id}:bottom`);
    }
  }
  e.hair = (ch.age ?? 40) >= 58 ? pick(GREY, `${ch.id}:hair`) : pick(HAIR, `${ch.id}:hair`);
  return naturalHair(e, ch.id, b);
}
/** Fair or red hair on a body it doesn't suit becomes a dark shade. */
function naturalHair(e: CastingEntry, id: string, b: PoolBody): CastingEntry {
  return b.darkHair && FAIR_HAIR.includes(e.hair ?? '') ? { ...e, hair: pick(DARK_HAIR, `${id}:hair`) } : e;
}

// Keep everyone already cast (unless --recast or a rule now breaks), then
// cast the rest: the most constrained first (uniforms, children, women,
// people in many cases), in docket order.
const todo: Character[] = [];
for (const ch of chars.values()) {
  if (!ch.sex) {
    missingSex.push(ch.id);
    continue;
  }
  const prev = old[ch.id];
  let b = prev && !RECAST ? POOL.find((p) => p.id === prev.body) : undefined;
  // --faces: an everyday Rocketbox body (no uniform, not a child's) is cast again
  if (b && FACES && !b.faces && b.age !== 'child' && !b.tags.some((t) => UNIFORMS.has(t))) b = undefined;
  if (b && fits(b, ch, jobsOf(ch))) {
    take(b, ch);
    out[ch.id] = REDRESS ? { ...dress(ch, b), ...(prev!.age !== undefined ? { age: prev!.age } : {}) } : naturalHair({ ...prev!, sex: ch.sex }, ch.id, b);
  } else todo.push(ch);
}
const rank = (ch: Character) => {
  const jobs = jobsOf(ch);
  return (jobs.some((t) => UNIFORMS.has(t)) ? 0 : 4) + (bracket(ch.age) === 'child' ? 0 : 2) + (ch.sex === 'f' ? 0 : 1) - ch.cases.length * 0.1;
};
todo.sort((a, b) => rank(a) - rank(b) || order.indexOf(a.cases[0]!) - order.indexOf(b.cases[0]!));
const uncast: string[] = [];
for (const ch of todo) {
  const jobs = jobsOf(ch);
  const options = POOL.filter((b) => fits(b, ch, jobs)).sort((a, b) => cost(a, ch, jobs) - cost(b, ch, jobs));
  const b = options[0];
  if (!b) {
    uncast.push(ch.id);
    continue;
  }
  take(b, ch);
  out[ch.id] = dress(ch, b);
}

// Two people in one case never wear the same top and bottom: the later one
// in docket order picks again (a suit or a uniform keeps its own colours).
for (const id of order) {
  const worn = new Set<string>();
  for (const ch of [...chars.values()].filter((x) => x.cases.includes(id) && out[x.id])) {
    const e = out[ch.id]!;
    if (!e.top || e.top === e.bottom) continue;
    for (let n = 2; worn.has(`${e.top}/${e.bottom}`) && n < 12; n++) {
      e.top = pick(TOPS, `${ch.id}:top:${n}`);
      e.bottom = pick(BOTTOMS, `${ch.id}:bottom:${n}`);
    }
    worn.add(`${e.top}/${e.bottom}`);
  }
}

// ---- the jury box ------------------------------------------------------------

interface Juror {
  id: string;
  sex: 'f' | 'm';
  /** the pool body it copies */
  source: string;
  age: Age;
}
const poolById = new Map(POOL.map((b) => [b.id, b]));
const JURORS: Juror[] = castFile.people
  .filter((p) => p.juror && poolById.has(p.juror))
  .map((p) => ({ id: p.id, sex: p.sex, source: p.juror!, age: poolById.get(p.juror!)!.age }));
const jurorById = new Map(JURORS.map((j) => [j.id, j]));
const juriesPath = 'art/people/juries.json';
const juriesFile = JSON.parse(readFileSync(juriesPath, 'utf8')) as { about: string; cases: Record<string, JurySeat[]> };
interface JurySeat {
  body: string;
  top: string;
  bottom: string;
  hair: string;
}
/** Jury cases next to each jury case: the jury trials just before and after
 *  it on any path (other cases in between don't count: only juries meet). */
const juryNext = new Map<string, Set<string>>();
for (const groups of sequences) {
  const juryGroups = groups.map((g) => g.filter((id) => jury.has(id))).filter((g) => g.length);
  juryGroups.forEach((g, i) => {
    for (const id of g) {
      const n = juryNext.get(id) ?? new Set<string>();
      for (const j of [i - 1, i + 1]) for (const other of juryGroups[j] ?? []) n.add(other);
      juryNext.set(id, n);
    }
  });
}
const juries: Record<string, JurySeat[]> = {};
const jurorCount = new Map<string, number>();
/** Pool bodies a witness or the accused plays in this case. */
const bodiesIn = (caseId: string) => new Set(used.get(caseId)?.keys() ?? []);
function juryOk(caseId: string, seats: JurySeat[]): boolean {
  if (seats.length !== 12 || new Set(seats.map((s) => s.body)).size !== 12) return false;
  const taken = bodiesIn(caseId);
  const women = seats.filter((s) => jurorById.get(s.body)?.sex === 'f').length;
  return seats.every((s) => jurorById.has(s.body) && !taken.has(jurorById.get(s.body)!.source)) && women >= 5 && women <= 7;
}
/** A juror's or spectator's colours, by case and place. */
function seatColours(caseId: string, kind: 'juror' | 'watcher', i: number, body: string): { top: string; bottom: string; hair: string } {
  const old = JURORS.find((j) => j.id === body)?.age === 'old';
  return {
    top: pick(TOPS, `${caseId}:${kind}${i}:top`),
    bottom: pick(BOTTOMS, `${caseId}:${kind}${i}:bottom`),
    hair: old ? pick(GREY, `${caseId}:${kind}${i}:hair`) : pick(HAIR, `${caseId}:${kind}${i}:hair`),
  };
}

function seatJury(caseId: string): JurySeat[] | null {
  const taken = bodiesIn(caseId);
  const near = new Set([...(juryNext.get(caseId) ?? [])].flatMap((n) => (juries[n] ?? []).map((s) => s.body)));
  const women = 5 + (hash(`${caseId}:women`) % 3); // five, six or seven
  const cost = (j: Juror) => (near.has(j.id) ? 100 : 0) + 4 * (jurorCount.get(j.id) ?? 0) + (hash(`${caseId}:${j.id}`) % 4);
  const pickSex = (sex: 'f' | 'm', n: number) => {
    const options = JURORS.filter((j) => j.sex === sex && !taken.has(j.source)).sort((a, b) => cost(a) - cost(b));
    // a jury of all one age looks staged: take the cheapest, then make sure
    // at least one older juror sits if any fits
    const chosen = options.slice(0, n);
    if (!chosen.some((j) => j.age === 'old')) {
      const old = options.find((j) => j.age === 'old' && !chosen.includes(j));
      if (old && chosen.length) chosen[chosen.length - 1] = old;
    }
    return chosen;
  };
  const f = pickSex('f', women);
  const m = pickSex('m', 12 - women);
  if (f.length + m.length < 12) return null;
  // seated mixed: interleave, then shuffle a little by the case
  const box: Juror[] = [];
  while (f.length || m.length) {
    if (f.length) box.push(f.shift()!);
    if (m.length) box.push(m.shift()!);
  }
  box.sort((a, b) => (hash(`${caseId}:seat:${a.id}`) % 5) - (hash(`${caseId}:seat:${b.id}`) % 5));
  return box.map((j, i) => ({
    body: j.id,
    ...seatColours(caseId, 'juror', i, j.id),
  }));
}
const unseated: string[] = [];
const juryCases = order.filter((id) => jury.has(id));
// keep the juries already seated, then seat the rest in docket order
for (const id of juryCases) {
  const prev = juriesFile.cases[id];
  if (prev && !RECAST && juryOk(id, prev)) {
    juries[id] = REDRESS ? prev.map((seat, i) => ({ ...seat, ...seatColours(id, 'juror', i, seat.body) })) : prev;
    for (const s of prev) jurorCount.set(s.body, (jurorCount.get(s.body) ?? 0) + 1);
  }
}
for (const id of juryCases) {
  if (juries[id]) continue;
  const seats = seatJury(id);
  if (!seats) {
    unseated.push(id);
    continue;
  }
  juries[id] = seats;
  for (const s of seats) jurorCount.set(s.body, (jurorCount.get(s.body) ?? 0) + 1);
}
let juryRepeats = 0;
for (const id of juryCases)
  for (const n of juryNext.get(id) ?? [])
    if (id < n) juryRepeats += (juries[id] ?? []).filter((s) => (juries[n] ?? []).some((t) => t.body === s.body)).length;

// ---- the public gallery --------------------------------------------------------

const galleryPath = 'art/people/gallery.json';
const galleryFile = JSON.parse(readFileSync(galleryPath, 'utf8')) as { about: string; cases: Record<string, GallerySeat[]> };
/** How many sit in the gallery, by courtroom: the bigger court draws more. */
const CROWD: Record<string, [number, number]> = { provincial: [3, 5], kingsbench: [6, 9], appeal: [2, 4] };
const roomOf = (id: string): string => {
  const court = load(id)[0]!.court;
  return court === 'appeal' ? 'appeal' : court === 'kings-bench' ? 'kingsbench' : 'provincial';
};
/** Each room's gallery places, by number, with their row (0 = front). */
const places = new Map<string, { n: number; row: number }[]>();
for (const room of Object.keys(CROWD)) {
  const marks = (JSON.parse(readFileSync(`public/proof/court/${room}.json`, 'utf8')) as { marks: Record<string, { feet: number[] }> }).marks;
  const seats = Object.entries(marks)
    .filter(([k]) => /^gallery\d+$/.test(k))
    .map(([k, m]) => ({ n: Number(k.slice('gallery'.length)), z: m.feet[2]! }));
  const rows = [...new Set(seats.map((s) => s.z))].sort((a, b) => a - b); // the bench is at -z: front row first
  places.set(room, seats.map((s) => ({ n: s.n, row: rows.indexOf(s.z) })).sort((a, b) => a.n - b.n));
}
const gallery: Record<string, GallerySeat[]> = {};
const watcherCount = new Map<string, number>();
/** Who can't sit in this case's gallery: its jurors, and anyone copying a
 *  body a witness or the accused plays. */
function barred(caseId: string): (j: Juror) => boolean {
  const taken = bodiesIn(caseId);
  const box = new Set((juries[caseId] ?? []).map((s) => s.body));
  return (j) => box.has(j.id) || taken.has(j.source);
}
function galleryOk(caseId: string, seats: GallerySeat[]): boolean {
  const [lo, hi] = CROWD[roomOf(caseId)]!;
  const free = new Set((places.get(roomOf(caseId)) ?? []).map((p) => p.n));
  const no = barred(caseId);
  return (
    seats.length >= lo &&
    seats.length <= hi &&
    new Set(seats.map((s) => s.body)).size === seats.length &&
    new Set(seats.map((s) => s.seat)).size === seats.length &&
    seats.every((s) => free.has(s.seat) && jurorById.has(s.body) && !no(jurorById.get(s.body)!))
  );
}
function fillGallery(caseId: string): GallerySeat[] {
  const room = roomOf(caseId);
  const [lo, hi] = CROWD[room]!;
  const free = places.get(room) ?? [];
  const n = Math.min(free.length, lo + (hash(`${caseId}:crowd`) % (hi - lo + 1)));
  const no = barred(caseId);
  // the cases just before and after (either file) show other faces
  const near = new Set([...(neighbours.get(caseId) ?? [])].flatMap((x) => (gallery[x] ?? []).map((s) => s.body)));
  const cost = (j: Juror) => (near.has(j.id) ? 100 : 0) + 4 * (watcherCount.get(j.id) ?? 0) + (hash(`${caseId}:watch:${j.id}`) % 6);
  const who = JURORS.filter((j) => !no(j)).sort((a, b) => cost(a) - cost(b) || a.id.localeCompare(b.id)).slice(0, n);
  // places: front rows fill first, scattered along each row
  const where = [...free].sort((a, b) => a.row * 5 + (hash(`${caseId}:place:${a.n}`) % 9) - (b.row * 5 + (hash(`${caseId}:place:${b.n}`) % 9)) || a.n - b.n);
  return who.map((j, i) => ({
    body: j.id,
    seat: where[i]!.n,
    ...seatColours(caseId, 'watcher', i, j.id),
  }));
}
// keep the galleries already filled, then fill the rest in docket order
for (const id of order) {
  const prev = galleryFile.cases[id];
  if (prev && !RECAST && galleryOk(id, prev)) {
    gallery[id] = REDRESS ? prev.map((seat, i) => ({ ...seat, ...seatColours(id, 'watcher', i, seat.body) })) : prev;
    for (const s of prev) watcherCount.set(s.body, (watcherCount.get(s.body) ?? 0) + 1);
  }
}
for (const id of order) {
  if (gallery[id]) continue;
  gallery[id] = fillGallery(id);
  for (const s of gallery[id]) watcherCount.set(s.body, (watcherCount.get(s.body) ?? 0) + 1);
}
const thinGallery = order.filter((id) => (gallery[id]?.length ?? 0) < CROWD[roomOf(id)]![0]);

// ---- report ------------------------------------------------------------------

let nextTo = 0;
for (const [id, bodies] of used) {
  for (const n of neighbours.get(id) ?? []) {
    for (const [body, who] of bodies) {
      const other = used.get(n)?.get(body);
      if (other && other !== who && id < n) nextTo++;
    }
  }
}
const sorted: Casting = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
const usedBodies = [...new Set(Object.values(sorted).map((e) => e.body))].sort();
console.log(`${Object.keys(sorted).length} characters cast on ${usedBodies.length} of ${POOL.length} pool bodies`);
console.log(`same body in neighbouring cases: ${nextTo}`);
for (const b of POOL) console.log(`  ${b.id.padEnd(24)} ${count.get(b.id) ?? 0}`);
if (missingSex.length) console.log(`no sex set in ${castingPath} (add "sex": "f" or "m"): ${missingSex.join(', ')}`);
if (uncast.length) console.log(`nobody in the pool fits: ${uncast.join(', ')}`);
console.log(`${Object.keys(juries).length} juries seated from ${JURORS.length} jurors; the same juror in the next jury case: ${juryRepeats}`);
if (unseated.length) console.log(`not enough jurors for: ${unseated.join(', ')}`);
console.log(`${Object.values(gallery).reduce((n, g) => n + g.length, 0)} spectators in ${Object.keys(gallery).length} galleries`);
if (thinGallery.length) console.log(`too few spectators for: ${thinGallery.join(', ')}`);
if (CHECK) process.exit(missingSex.length || uncast.length || unseated.length || thinGallery.length ? 1 : 0);

// Characters no longer in any case keep their entry, so a cut scene can come
// back; anyone who couldn't be cast keeps their sex for next time.
for (const [id, e] of Object.entries(old)) if (!sorted[id]) sorted[id] = e;
const result = { about: castingFile.about, characters: Object.fromEntries(Object.entries(sorted).sort(([a], [b]) => a.localeCompare(b))) };
// one character a line, so a change reads well in a diff
const lines = Object.entries(result.characters).map(([id, e]) => `  ${JSON.stringify(id)}: ${JSON.stringify(e)}`);
const json = `{\n "about": ${JSON.stringify(result.about)},\n "characters": {\n${lines.join(',\n')}\n }\n}\n`;
writeFileSync(castingPath, json);
writeFileSync('public/proof/people/casting.json', `${JSON.stringify(result.characters)}\n`);

// one case a line
const juryLines = Object.entries(juries)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([id, seats]) => `  ${JSON.stringify(id)}: ${JSON.stringify(seats)}`);
writeFileSync(juriesPath, `{\n "about": ${JSON.stringify(juriesFile.about)},\n "cases": {\n${juryLines.join(',\n')}\n }\n}\n`);
writeFileSync('public/proof/people/juries.json', `${JSON.stringify(Object.fromEntries(Object.entries(juries).sort(([a], [b]) => a.localeCompare(b))))}\n`);

// one case a line
const galleryLines = Object.entries(gallery)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([id, seats]) => `  ${JSON.stringify(id)}: ${JSON.stringify(seats)}`);
writeFileSync(galleryPath, `{\n "about": ${JSON.stringify(galleryFile.about)},\n "cases": {\n${galleryLines.join(',\n')}\n }\n}\n`);
writeFileSync('public/proof/people/gallery.json', `${JSON.stringify(Object.fromEntries(Object.entries(gallery).sort(([a], [b]) => a.localeCompare(b))))}\n`);
