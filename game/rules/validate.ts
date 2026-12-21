// The case validator. Checks a case file before it can ship:
// every line exists and has a speaker in the cast, every effect names a real
// issue, every requirement can actually be met, every piece of evidence can be
// found, every lead can be reached within the prep days, and ids are unique.
// Run by tests/cases.test.ts on every case in cases/.

import { validateBoard } from './board.ts';
import { GROUNDS } from './stock.ts';
import { TUNING } from './tuning.ts';
import type { CaseFile, Requires } from './types.ts';

export interface Report {
  errors: string[];
  warnings: string[];
}

/** Line ids double as voice file names: lowercase letters, digits, dots and dashes. */
const LINE_ID = /^[a-z0-9][a-z0-9.-]*$/;

/** Ids the career supplies (judge and rival memory, earlier cases), not the case. */
export const fromCareer = (id: string): boolean => id.startsWith('memory:') || id.startsWith('past:') || id.startsWith('firm:');
const MEMORY_ID = /^(memory:[a-z0-9-]+:(met|respect|wary|bully|beaten|beaten-twice|lost|deal)|past:[a-z0-9-]+(:(win|partial|loss))?|firm:(mentor:[a-z0-9-]+|colleague:[a-z0-9-]+(:(win|partial|loss))?|focus:(criminal|corporate|injury)|staff:[a-z0-9-]+))$/;

export function validateCase(c: CaseFile, opts: { strict?: boolean } = {}): Report {
  const errors: string[] = [];
  const warnings: string[] = [];
  const strict = opts.strict ?? true;
  const err = (m: string): void => void errors.push(m);
  const warn = (m: string): void => void warnings.push(m);

  // ---- ids ----
  const seen = new Map<string, string>();
  const claim = (id: string, what: string): void => {
    if (!id) err(`${what} has an empty id`);
    const prev = seen.get(id);
    if (prev) err(`Duplicate id "${id}" (${prev} and ${what})`);
    else seen.set(id, what);
  };
  for (const w of c.witnesses) {
    for (const t of w.direct) claim(t.id, `testimony of ${w.id}`);
    for (const x of w.cross) claim(x.id, `cross line on ${w.id}`);
  }
  for (const e of c.evidence) claim(e.id, 'evidence');
  for (const l of c.investigation.leads) claim(l.id, 'lead');
  for (const p of c.closing) claim(p.id, 'closing point');
  for (const m of c.motions) claim(m.id, 'motion');
  for (const q of c.panel?.questions ?? []) claim(q.id, 'question from the bench');
  const themeIds = new Set<string>();
  for (const t of [...c.theories.flatMap((x) => x.themes), ...c.opponent.themes]) {
    if (themeIds.has(t.id)) err(`Duplicate theme id "${t.id}"`);
    themeIds.add(t.id);
  }

  // ---- cast and lines ----
  const cast = new Set(c.cast.map((m) => m.id));
  const lineIds = new Set<string>();
  for (const l of c.lines) {
    if (lineIds.has(l.id)) err(`Duplicate line id "${l.id}"`);
    lineIds.add(l.id);
    if (!LINE_ID.test(l.id)) err(`Line id "${l.id}" can't be a voice file name (use a-z, 0-9, dots and dashes)`);
    if (!cast.has(l.speaker)) err(`Line "${l.id}" is spoken by "${l.speaker}", who isn't in the cast`);
    if (!l.text.trim()) err(`Line "${l.id}" is empty`);
  }
  for (const id of [c.counsel.player, c.counsel.opponent, c.judge.id, c.opponent.id, c.intake.client]) {
    if (!cast.has(id)) err(`"${id}" is named in the file but isn't in the cast`);
  }
  const used = new Set<string>();
  const needLines = (ids: string[] | undefined, where: string): void => {
    for (const id of ids ?? []) {
      used.add(id);
      if (!lineIds.has(id)) err(`${where} uses line "${id}", which doesn't exist`);
    }
  };

  // ---- issues and effects ----
  const issues = new Set(c.issues.map((i) => i.id));
  const appeal = c.court === 'appeal';
  // An appeal's issues are its grounds: two to five.
  const fewest = appeal ? 2 : 3;
  if (strict && (c.issues.length < fewest || c.issues.length > 5)) err(`A ${appeal ? 'Court of Appeal file needs 2' : 'case needs 3'} to 5 ${appeal ? 'grounds' : 'issues'} (has ${c.issues.length})`);
  if (c.area && !['criminal', 'corporate', 'injury'].includes(c.area)) err(`Unknown practice area "${c.area}"`);
  if (c.referredTo !== undefined && (typeof c.referredTo !== 'string' || !c.referredTo.trim() || c.stage < 4)) err('referredTo is a stage 4 name: who takes the file outside the firm');
  for (const i of c.issues) {
    if (i.start < 0 || i.start > 100) err(`Issue "${i.id}" starts outside 0 to 100`);
    if (i.remedy && !appeal) err(`Issue "${i.id}" has a remedy, but only a Court of Appeal ground has one`);
    if (i.remedy && !['acquittal', 'new-trial', 'substitute'].includes(i.remedy.kind)) err(`Issue "${i.id}" has an unknown remedy "${i.remedy.kind}"`);
  }
  const effects = (e: Record<string, number>, where: string): void => {
    for (const k of Object.keys(e)) if (!issues.has(k)) err(`${where} moves "${k}", which isn't an issue`);
  };

  // ---- what can be known ----
  // From investigation: the start, each lead's id and reveals.
  const fromInvestigation = new Set<string>(c.investigation.start);
  for (const l of c.investigation.leads) {
    fromInvestigation.add(`lead:${l.id}`);
    for (const r of [...l.reveals, ...(l.disclose?.ids ?? [])]) fromInvestigation.add(r);
  }
  // From the trial record.
  const fromRecord = new Set<string>();
  for (const w of c.witnesses) {
    for (const t of w.direct) fromRecord.add(`said:${t.id}`);
    for (const x of w.cross) {
      fromRecord.add(x.kind === 'impeach' ? `impeached:${x.id}` : `said:${x.id}`);
    }
    fromRecord.add(`broken:${w.id}`);
  }
  for (const e of c.evidence) fromRecord.add(`exhibit:${e.id}`);
  const disclosable = c.investigation.leads.flatMap((l) => l.disclose?.ids ?? []);
  // A granted motion is known to both sides at trial ("granted:<motion>").
  const rulings = c.motions.map((m) => `granted:${m.id}`);
  const opponentKnows = new Set([...c.opponent.knows, ...disclosable, ...rulings, ...fromRecord]);
  const playerKnows = new Set([...fromInvestigation, ...rulings, ...fromRecord]);
  const partyKnows = (party: 'claim' | 'defence'): Set<string> => (party === c.playerParty ? playerKnows : opponentKnows);
  const reqs = (r: Requires | undefined, known: Set<string>, where: string): void => {
    for (const id of r ?? []) {
      if (fromCareer(id)) {
        if (!MEMORY_ID.test(id)) err(`${where} requires "${id}", which isn't a memory id the career can supply`);
      } else if (!known.has(id)) err(`${where} requires "${id}", which nothing in the case provides`);
    }
  };
  const motionIds = new Set(c.motions.map((m) => m.id));
  const excl = (m: string | undefined, where: string): void => {
    if (m && !motionIds.has(m)) err(`${where} is excluded by motion "${m}", which doesn't exist`);
  };

  // ---- witnesses ----
  const witnessIds = new Set(c.witnesses.map((w) => w.id));
  // Improper questions (`bench`, docs/BENCH.md) may be objected to or never
  // asked, and the player can't ask them, so nothing may depend on one.
  const careerNeeds = [
    ...c.closing.flatMap((p) => p.needs),
    ...c.witnesses.flatMap((w) => [...(w.requires ?? []), ...w.direct.flatMap((t) => t.requires ?? []), ...w.cross.flatMap((x) => [...(x.requires ?? []), ...(x.after ? [x.after] : [])])]),
    ...c.evidence.flatMap((e) => e.requires ?? []),
  ];
  // Every objection is on one of the four grounds the court knows (the judge's lines and reasons are written for those).
  const ground = (objection: string | undefined, at: string): void => {
    if (objection !== undefined && !(GROUNDS as string[]).includes(objection)) err(`${at} objects on "${objection}", which isn't a ground (${GROUNDS.join(', ')})`);
  };
  const bench = (id: string, objection: string | undefined, at: string): void => {
    if (!objection) err(`${at} is bench-only, so it must be improper on a ground ("objection")`);
    if (careerNeeds.includes(`said:${id}`)) err(`${at} is bench-only, but something else needs "said:${id}"`);
  };
  for (const w of c.witnesses) {
    const where = `Witness "${w.id}"`;
    if (!cast.has(w.id)) err(`${where} isn't in the cast`);
    if (w.composure <= 0 || w.composure > 100) err(`${where} composure must be 1 to 100`);
    if (w.credibility <= 0 || w.credibility > 100) err(`${where} credibility must be 1 to 100`);
    reqs(w.requires, partyKnows(w.calledBy), where);
    if (w.direct.length === 0) warn(`${where} has no direct testimony`);
    if (w.cross.length === 0) warn(`${where} has no cross-examination lines`);
    const crosser = w.calledBy === 'claim' ? 'defence' : 'claim';
    for (const t of w.direct) {
      const at = `Testimony "${t.id}"`;
      needLines(t.lines, at);
      if (t.lines.length < 2) err(`${at} needs a question line and an answer line`);
      effects(t.effects, at);
      reqs(t.requires, partyKnows(w.calledBy), at);
      excl(t.excludedBy, at);
      ground(t.objection, at);
      if (t.bench) bench(t.id, t.objection, at);
    }
    for (const x of w.cross) {
      const at = `Cross line "${x.id}"`;
      needLines(x.lines, at);
      needLines(x.holdLines, at);
      if (x.lines.length < 2) err(`${at} needs a question line and an answer line`);
      effects(x.effects, at);
      reqs(x.requires, partyKnows(crosser), at);
      excl(x.excludedBy, at);
      ground(x.objection, at);
      if (x.bench) {
        bench(x.id, x.objection, at);
        if (x.kind !== 'question') err(`${at} is bench-only, so it must be a plain question (not a ${x.kind})`);
        if (x.objection === 'leading') err(`${at} is bench-only and objects to leading, but counsel may lead on cross`);
      }
      if (x.put) {
        if (x.kind !== 'press') err(`${at} has a "put", so it must be a press`);
        if (crosser !== c.playerParty) err(`${at} has a "put", but the player never crosses this witness`);
        if (!x.put.needs.length) err(`${at} puts something to the witness, so "put" must need something found in investigation`);
        reqs(x.put.needs, partyKnows(crosser), `${at} "put"`);
        needLines([x.put.line], `${at} "put"`);
      }
      if (x.kind === 'impeach') {
        if (!x.after) warn(`${at} is an impeachment with no "after": it can be used before the witness says anything`);
        else if (!w.direct.some((t) => `said:${t.id}` === x.after)) err(`${at} needs "${x.after}", which isn't this witness's own testimony`);
        if (!x.requires?.length) err(`${at} is an impeachment, so it must require something found in investigation`);
      }
    }
    if (w.broken) {
      needLines(w.broken.lines, `${where} breaking`);
      effects(w.broken.effects, `${where} breaking`);
    }
  }

  // ---- evidence ----
  for (const e of c.evidence) {
    const at = `Evidence "${e.id}"`;
    effects(e.effects, at);
    needLines(e.lines, at);
    excl(e.excludedBy, at);
    if (e.through.length === 0) err(`${at} has no witness to enter it through`);
    for (const w of e.through) if (!witnessIds.has(w)) err(`${at} is entered through "${w}", who isn't a witness`);
    // A witness's line in an exhibit plays only while that witness is on the
    // stand, so one speaking for the exhibit needs every "through" witness to
    // have a line of their own (playtest round 1: a witness who had stepped
    // down described the door camera still).
    const speakers = new Set((e.lines ?? []).map((id) => c.lines.find((l) => l.id === id)?.speaker).filter((s): s is string => !!s && witnessIds.has(s)));
    if (speakers.size) for (const w of e.through) if (!speakers.has(w)) err(`${at} has a line for ${[...speakers].join(', ')} but none for "${w}", who can also enter it`);
    for (const s of speakers) if (!e.through.includes(s)) err(`${at} has a line for "${s}", who can't enter it`);
    reqs(e.requires, partyKnows(e.side), at);
    if (e.side === c.playerParty && !e.requires?.length && !c.investigation.start.length) {
      warn(`${at} needs no investigation: the player always has it`);
    }
    // A player-side exhibit is only usable if one of its witnesses can take the stand for the player.
    if (e.side === c.playerParty) {
      const reachable = e.through.some((id) => c.witnesses.some((w) => w.id === id));
      if (!reachable) err(`${at} can never be entered`);
    }
  }

  // ---- leads: reachable within the prep days ----
  const required = new Set<string>([
    ...c.investigation.leads.flatMap((l) => l.requires ?? []),
    ...c.theories.flatMap((t) => t.requires ?? []),
    ...c.motions.flatMap((m) => m.requires),
    ...c.evidence.flatMap((e) => e.requires ?? []),
    ...c.witnesses.flatMap((w) => [...(w.requires ?? []), ...w.direct.flatMap((t) => t.requires ?? []), ...w.cross.flatMap((x) => x.requires ?? [])]),
    ...(c.offer?.pressure.ids ?? []),
    // On appeal, submissions and answers rely on what reading the record found.
    ...c.closing.flatMap((p) => p.needs),
    ...(c.panel?.questions ?? []).flatMap((q) => q.answers.flatMap((x) => x.needs ?? [])),
  ]);
  const leadById = new Map(c.investigation.leads.map((l) => [l.id, l]));
  const cost = new Map<string, number>(); // cheapest days to know each id
  for (const id of c.investigation.start) cost.set(id, 0);
  for (let pass = 0; pass < 50; pass++) {
    let changed = false;
    for (const l of leadById.values()) {
      const need = (l.requires ?? []).map((r) => (fromCareer(r) ? 0 : cost.get(r)));
      if (need.some((n) => n === undefined)) continue;
      const total = l.days + need.reduce<number>((a, b) => a + (b as number), 0);
      for (const r of [`lead:${l.id}`, ...l.reveals, ...(l.disclose?.ids ?? [])]) {
        const prev = cost.get(r);
        if (prev === undefined || total < prev) {
          cost.set(r, total);
          changed = true;
        }
      }
    }
    if (!changed) break;
  }
  for (const l of c.investigation.leads) {
    const at = `Lead "${l.id}"`;
    needLines(l.lines, at);
    if (l.days < 1) err(`${at} must cost at least 1 day`);
    const reach = cost.get(`lead:${l.id}`);
    if (reach === undefined) err(`${at} can never be reached`);
    else if (reach > c.intake.prepDays) err(`${at} needs ${reach} days to reach, more than the ${c.intake.prepDays} prep days`);
    if (l.reveals.length === 0 && !l.deadEnd && !required.has(`lead:${l.id}`)) err(`${at} reveals nothing; mark it "deadEnd": true if that's on purpose`);
    // A lead nothing uses is a hidden dead end.
    const usedSomewhere = [`lead:${l.id}`, ...l.reveals].some((r) => required.has(r));
    if (!l.deadEnd && !usedSomewhere) warn(`${at} reveals ids nothing else uses`);
    if (l.disclose) {
      if (c.playerParty !== 'claim') err(`${at} discloses to the other side, but only the Crown or plaintiff discloses`);
      if (!l.disclose.ids.length || !l.disclose.note.trim()) err(`${at} needs disclosure ids and a note`);
      if (!l.disclose.ids.some((id) => required.has(id))) warn(`${at} discloses ids nothing uses`);
    }
  }
  errors.push(...validateBoard(c));
  // The Crown must disclose: a Crown case should make investigating cost something.
  if (strict && c.path === 'crown' && !c.investigation.leads.some((l) => l.disclose)) warn('A Crown case should have at least one lead that discloses something to the defence');
  if (strict && c.path === 'crown' && c.outcomes && !c.outcomes.withdrawn) warn('A Crown case should have a withdrawn scene (outcomes.withdrawn), or withdrawing plays no scene');
  const totalDays = c.investigation.leads.reduce((a, l) => a + l.days, 0);
  if (strict && totalDays <= c.intake.prepDays) err(`There must be more leads than days (leads cost ${totalDays}, prep is ${c.intake.prepDays})`);

  // ---- theories, motions, closing ----
  if (c.theories.length < (strict ? 2 : 1)) err(`A case needs ${strict ? 'two or three' : 'at least one'} theories`);
  for (const t of c.theories) {
    const at = `Theory "${t.id}"`;
    if (t.themes.length < 2) err(`${at} needs at least two themes`);
    if (t.shift) effects(t.shift, at);
    // Proof is the burden side's: the player's own theory must move it their way.
    const helps = c.playerParty === 'claim' ? 1 : -1;
    for (const [k, v] of Object.entries(t.shift ?? {})) if (v * helps < 0) err(`${at} shifts "${k}" by ${v}, against the player's own side (${c.playerParty === 'claim' ? 'up' : 'down'} helps)`);
    reqs(t.requires, fromInvestigation, at);
    for (const th of t.themes) {
      for (const i of th.issues) if (!issues.has(i)) err(`Theme "${th.id}" names "${i}", which isn't an issue`);
      needLines(th.lines, `Theme "${th.id}"`);
    }
  }
  if (c.theories.every((t) => t.requires?.length)) err('At least one theory must need no investigation');
  for (const th of c.opponent.themes) {
    for (const i of th.issues) if (!issues.has(i)) err(`Theme "${th.id}" names "${i}", which isn't an issue`);
    needLines(th.lines, `Theme "${th.id}"`);
  }
  for (const m of c.motions) {
    reqs(m.requires, fromInvestigation, `Motion "${m.id}"`);
    needLines(m.grantedLines, `Motion "${m.id}"`);
    needLines(m.deniedLines, `Motion "${m.id}"`);
    for (const i of Object.keys(m.shift ?? {})) if (!issues.has(i)) err(`Motion "${m.id}" shifts "${i}", which isn't an issue`);
  }
  for (const p of c.closing) {
    const at = `Closing point "${p.id}"`;
    if (!issues.has(p.issue)) err(`${at} names "${p.issue}", which isn't an issue`);
    // On appeal the record is the trial transcript: a side may rely on whatever it can know.
    for (const n of p.needs) {
      if (appeal ? !partyKnows(p.party).has(n) && !fromCareer(n) : !fromRecord.has(n)) err(`${at} needs "${n}", which can never be on the record`);
    }
    needLines(p.lines, at);
    const helps = p.party === 'claim' ? p.delta > 0 : p.delta < 0;
    if (!helps) err(`${at} moves its issue the wrong way for ${p.party}`);
  }
  for (const party of ['claim', 'defence'] as const) {
    if (!c.closing.some((p) => p.party === party)) err(`No closing points for ${party}`);
  }
  if (c.offer) {
    needLines(c.offer.lines, 'The offer');
    for (const id of c.offer.pressure.ids) if (!fromInvestigation.has(id)) err(`The offer counts "${id}", which investigation never finds`);
  }
  if (c.lesser) for (const i of c.lesser.issues) if (!issues.has(i)) err(`The lesser offence names "${i}", which isn't an issue`);

  needLines(c.intake.lines, 'The intake');
  for (const [i, v] of (c.intake.variants ?? []).entries()) {
    const at = `Intake variant ${i + 1}`;
    if (!v.lines.length) err(`${at} has no lines`);
    needLines(v.lines, at);
    reqs(v.requires, fromInvestigation, at);
    reqs(v.unless, fromInvestigation, `${at} (unless)`);
    if (![...(v.requires ?? []), ...(v.unless ?? [])].some(fromCareer)) warn(`${at} names no memory or past-case id, so it always or never plays`);
  }
  for (const [i, r] of (c.recall ?? []).entries()) {
    const at = `Recall scene ${i + 1} (${r.at})`;
    if (!['intake', 'trial', 'result'].includes(r.at)) err(`${at} plays at "${r.at}"; use intake, trial or result`);
    if (!r.lines.length) err(`${at} has no lines`);
    needLines(r.lines, at);
    // Intake scenes play before any motion is heard, so only later scenes may name a ruling.
    const recallKnows = r.at === 'intake' ? fromInvestigation : new Set([...fromInvestigation, ...rulings]);
    reqs(r.requires, recallKnows, at);
    reqs(r.unless, recallKnows, `${at} (unless)`);
    if (![...r.requires, ...(r.unless ?? [])].some(fromCareer)) warn(`${at} names no memory or past-case id, so it isn't a memory`);
  }
  for (const [k, ids] of Object.entries(c.outcomes ?? {})) needLines(ids, `The ${k} scene`);
  // ---- Court of Appeal ----
  if (c.verdictBy === 'panel' || appeal || c.panel) {
    if (c.verdictBy !== 'panel' || !appeal) err('A Court of Appeal file sits in the Court of Appeal ("court": "appeal") with "verdictBy": "panel"');
    if (c.jury) err('The Court of Appeal has no jury');
    if (c.lesser) warn('An appeal decides grounds, not offences: use a "substitute" remedy on a ground instead of "lesser"');
    const justices = c.panel?.justices ?? [];
    if (justices.length !== TUNING.panel.size) err(`The panel needs ${TUNING.panel.size} justices (has ${justices.length})`);
    const jids = new Set<string>();
    for (const j of justices) {
      const at = `Justice "${j.id}"`;
      if (jids.has(j.id)) err(`${at} sits twice`);
      jids.add(j.id);
      if (!cast.has(j.id)) err(`${at} isn't in the cast`);
      if (Math.abs(j.lean) > TUNING.jury.lean.max) err(`${at} leans more than ${TUNING.jury.lean.max}`);
      if (!j.listens.length) warn(`${at} cares about no ground`);
      for (const i of j.listens) if (!issues.has(i)) err(`${at} listens for "${i}", which isn't a ground`);
      needLines(j.dissent, `${at}'s dissent`);
      if (strict && !j.dissent?.length) warn(`${at} has no dissent, so a split court reads nothing for them`);
    }
    if (justices.length && !jids.has(c.judge.id)) err(`The presiding justice ("${c.judge.id}") must sit on the panel`);
    const asked = new Set<string>();
    for (const q of c.panel?.questions ?? []) {
      const at = `Question "${q.id}"`;
      if (!jids.has(q.justice)) err(`${at} is asked by "${q.justice}", who isn't on the panel`);
      const pt = c.closing.find((p) => p.id === q.after);
      if (!pt) err(`${at} follows "${q.after}", which isn't a submission`);
      if (asked.has(q.after)) err(`${at}: only one question may follow each submission ("${q.after}")`);
      asked.add(q.after);
      needLines(q.lines, at);
      if (!q.lines.length) err(`${at} has no lines`);
      if (q.answers.length < 2) err(`${at} needs at least two answers`);
      const aids = new Set<string>();
      for (const a of q.answers) {
        const aat = `${at}, answer "${a.id}"`;
        if (aids.has(a.id)) err(`${aat} is a duplicate`);
        aids.add(a.id);
        if (!a.label.trim()) err(`${aat} needs a label`);
        needLines(a.lines, aat);
        effects(a.effects, aat);
        if (pt) reqs(a.needs, partyKnows(pt.party), aat);
      }
    }
    for (const w of c.witnesses) {
      if (!(w.requires ?? []).some((r) => r.startsWith('granted:'))) warn(`Witness "${w.id}": the Court of Appeal hears witnesses only on fresh evidence, so they should require a granted motion`);
    }
  }

  if (strict && c.verdictBy === 'jury' && c.lesser && c.outcomes && !c.outcomes.hung) warn('A jury case with a lesser offence should have a hung scene (outcomes.hung), or a hung jury plays the lesser-offence scene');

  // ---- jury (King's Bench) ----
  if (c.verdictBy === 'jury') {
    if (c.kind !== 'criminal') err('Only criminal trials have juries (civil trials at King\'s Bench are judge alone)');
    if (c.court !== 'kings-bench') err('Juries sit only in King\'s Bench');
    const blocs = c.jury?.blocs ?? [];
    if (blocs.length < 2 || blocs.length > 4) err(`A jury needs two to four blocs (has ${blocs.length})`);
    const size = blocs.reduce((a, b) => a + b.size, 0);
    if (blocs.length && size !== TUNING.jury.criminalSize) err(`The jury's blocs add up to ${size} jurors, not ${TUNING.jury.criminalSize}`);
    const blocIds = new Set<string>();
    for (const b of blocs) {
      const at = `Jury bloc "${b.id}"`;
      if (blocIds.has(b.id) || b.id === 'all') err(`${at}: bloc ids must be unique and not "all"`);
      blocIds.add(b.id);
      if (!b.label.trim()) err(`${at} needs a label`);
      if (b.size < 1) err(`${at} needs at least one juror`);
      if (Math.abs(b.lean) > TUNING.jury.lean.max) err(`${at} leans more than ${TUNING.jury.lean.max}`);
      if (b.attention < TUNING.jury.attention.min || b.attention > TUNING.jury.attention.max) err(`${at} attention must be ${TUNING.jury.attention.min} to ${TUNING.jury.attention.max}`);
      if (!b.listens.length) warn(`${at} listens for no issue`);
      for (const i of b.listens) if (!issues.has(i)) err(`${at} listens for "${i}", which isn't an issue`);
    }
  } else if (c.jury) err('The case has a jury but its verdict is by a judge (set "verdictBy": "jury")');

  // ---- unused lines ----
  for (const id of lineIds) if (!used.has(id)) warn(`Line "${id}" is never used`);

  return { errors, warnings };
}
