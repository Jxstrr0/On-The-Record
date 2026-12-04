// The 3D courtroom above the trial's text: works out who sits where from
// the case file, then follows the trial log, playing each new line in turn
// (camera cut, lip-sync, voice when recorded) with a caption.
//
// The text log stays the record of everything said; the 3D view is only a
// show of it. If WebGL or the 3D files aren't there, or the player turns
// the view off, the trial plays as text exactly as before.

import type { Trial, TrialEvent } from '../rules/trial.ts';
import type { CaseFile } from '../rules/types.ts';
import { el } from './dom.ts';
import { voiceKey } from '../voice/lines.ts';
import { preset } from '../voice/player.ts';

type View = import('../render/court.ts').CourtView;
/** Mirrors Seat in render/court.ts (kept here so this file loads without three.js). */
export interface Seat {
  castId: string;
  person: string;
  mark: string;
}

/** localStorage key for the 3D view switch ("off" to hide it); the same
 *  switch as "3D scenes" in Settings (game/settings.ts). */
const VIEW_KEY = 'otr.view3d';
/** localStorage key for the player's look: "player_a" or "player_b". */
const LOOK_KEY = 'otr.look';

function stored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function store(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode: the switch just won't be remembered.
  }
}

/** Which baked courtroom a case is heard in. The Court of Appeal isn't
 *  built yet, so appeals stay in the Provincial Court for now. */
export function courtRoom(c: CaseFile): string {
  return c.court === 'kings-bench' ? 'kingsbench' : 'provincial';
}

/** Counsel and the judge are robed in King's Bench (and, when it's built,
 *  the Court of Appeal); the Provincial Court sits in suits. */
export function robedCourt(room: string): boolean {
  return room !== 'provincial';
}

/** The jury's seats: each bloc takes the next seats in the box, front row
 *  first, in the order the case lists them (a bloc of three is three
 *  people side by side). Returns the cast ids per bloc id. */
export function jurySeats(c: CaseFile): Map<string, string[]> {
  const out = new Map<string, string[]>();
  if (c.verdictBy !== 'jury' || courtRoom(c) !== 'kingsbench') return out;
  let n = 0;
  for (const b of c.jury?.blocs ?? []) {
    const ids: string[] = [];
    for (let i = 0; i < b.size && n < 12; i++) ids.push(`_juror${++n}`);
    out.set(b.id, ids);
  }
  return out;
}

/** Who sits where for a case: the judge on the bench, each side's counsel
 *  at their table (the Crown or claimant on the right, nearest the witness
 *  box), the accused beside the defence (a civil client beside their own
 *  counsel), the clerk and sheriff, and every
 *  witness waiting to be called. Only people with a 3D model are seated;
 *  the rest are heard, not seen. */
export function courtSeats(c: CaseFile, people: Set<string>, look: string): Seat[] {
  const person = (id: string) => (id === 'player' ? look : id);
  const crown = c.playerParty === 'claim' ? c.counsel.player : c.counsel.opponent;
  const defence = c.playerParty === 'claim' ? c.counsel.opponent : c.counsel.player;
  const seats: Seat[] = [
    { castId: c.judge.id, person: c.judge.id, mark: 'judge' },
    { castId: crown, person: person(crown), mark: 'crown' },
    { castId: defence, person: person(defence), mark: 'defence' },
    { castId: '_clerk', person: 'clerk', mark: 'clerk' },
    { castId: '_sheriff', person: 'sheriff', mark: 'sheriff' },
  ];
  const free = (m: { id: string }) => !seats.some((s) => s.castId === m.id);
  if (c.kind === 'civil') {
    // a civil client sits beside their counsel, at the second chair
    const client = c.cast.find((m) => /\byour client\b|^the defendant\b/i.test(m.role) && free(m));
    if (client) seats.push({ castId: client.id, person: client.id, mark: c.playerParty === 'claim' ? 'crown2' : 'defence2' });
  } else {
    // the accused: named so on the Crown path, "your client" on the defence path
    const accused = c.cast.find((m) => /\baccused\b/i.test(m.role) && free(m)) ?? c.cast.find((m) => /^your client\b/i.test(m.role) && free(m));
    if (accused) seats.push({ castId: accused.id, person: accused.id, mark: 'accused' });
  }
  for (const w of c.witnesses) {
    if (!seats.some((s) => s.castId === w.id)) seats.push({ castId: w.id, person: w.id, mark: 'witness' });
  }
  // the twelve in the jury box (juror01 to juror12 in cast.json)
  for (const ids of jurySeats(c).values()) {
    for (const id of ids) {
      const n = Number(id.slice('_juror'.length));
      seats.push({ castId: id, person: `juror${String(n).padStart(2, '0')}`, mark: `juror${n}` });
    }
  }
  return seats.filter((s) => people.has(s.person));
}

export class CourtStage {
  readonly el: HTMLElement;
  private c: CaseFile;
  private view: View | null = null;
  private opening = false;
  private closed = false;
  private seen = 0;
  private queue: TrialEvent[] = [];
  private playing = false;
  private caption: HTMLElement;
  private who: HTMLElement;
  private toggle: HTMLButtonElement;
  private trial: Trial | null = null;
  private names: Map<string, string>;

  constructor(c: CaseFile, names: Map<string, string>) {
    this.c = c;
    this.names = names;
    this.who = el('span', { class: 'stage__who' });
    // empty (and hidden) until the first line plays
    this.caption = el('p', { class: 'stage__caption', 'aria-hidden': 'true' });
    this.toggle = el('button', { class: 'stage__toggle chip', type: 'button' }, '');
    this.toggle.addEventListener('click', () => this.setOn(!this.on));
    this.el = el('section', { class: 'stage', 'aria-label': 'Courtroom' }, this.caption, this.toggle);
    this.paint();
    if (this.on) void this.open();
  }

  private get on(): boolean {
    return stored(VIEW_KEY) !== 'off';
  }

  private setOn(on: boolean): void {
    store(VIEW_KEY, on ? 'on' : 'off');
    if (on) void this.open();
    else {
      this.view?.dispose();
      this.view = null;
    }
    this.paint();
  }

  private paint(): void {
    this.el.classList.toggle('stage--off', !this.on);
    this.toggle.textContent = this.on ? 'Text only' : 'Show the courtroom';
    this.toggle.setAttribute('aria-pressed', this.on ? 'false' : 'true');
  }

  private async open(): Promise<void> {
    if (this.view || this.opening || this.closed) return;
    this.opening = true;
    this.el.classList.add('stage--loading');
    try {
      const base = import.meta.env.BASE_URL;
      const [{ CourtView }, cast] = await Promise.all([
        import('../render/court.ts'),
        fetch(`${base}proof/people/cast.json`).then((r) => r.json() as Promise<{ people: { id: string }[] }>),
      ]);
      const people = new Set(cast.people.map((p) => p.id));
      const c = this.c;
      const view = await CourtView.open({
        base,
        room: courtRoom(c),
        robed: robedCourt(courtRoom(c)),
        seats: courtSeats(c, people, stored(LOOK_KEY) === 'player_b' ? 'player_b' : 'player_a'),
        judge: c.judge.id,
        counsel: {
          crown: c.playerParty === 'claim' ? c.counsel.player : c.counsel.opponent,
          defence: c.playerParty === 'claim' ? c.counsel.opponent : c.counsel.player,
        },
      });
      if (this.closed || !this.on) {
        view.dispose();
        return;
      }
      this.view = view;
      this.el.prepend(view.el);
      // ?debug3d lets the screenshot tests drive the camera by hand.
      if (new URLSearchParams(location.search).has('debug3d')) Object.assign(window, { otrCourt: view });
      view.preload();
      if (this.trial) {
        view.setStand(this.trial.state.stand);
        // Start fresh from here: the log above already holds the past.
        this.queue = [];
        this.seen = this.trial.state.log.length;
      }
    } catch {
      // No WebGL or no files: stay with the text.
      this.el.classList.add('stage--failed');
    } finally {
      this.opening = false;
      this.el.classList.remove('stage--loading');
    }
  }

  /** Called after every move: queue the new lines and play them in order. */
  follow(t: Trial): void {
    this.trial = t;
    const log = t.state.log;
    if (this.seen > log.length) this.seen = 0;
    const fresh = log.slice(this.seen);
    this.seen = log.length;
    if (!this.view) return;
    this.view.setStand(t.state.stand);
    // A new move skips anything still waiting from the last one.
    this.queue = fresh.filter((e) => e.kind === 'line' || e.kind === 'verdict' || e.kind === 'phase' || (e.kind === 'jury' && !!e.cue));
    if (!this.playing) this.next();
  }

  private next(): void {
    const view = this.view;
    const e = this.queue.shift();
    if (!view || !e) {
      this.playing = false;
      return;
    }
    this.playing = true;
    if (e.kind === 'jury' && e.cue) {
      // The jury box: the bloc (or everyone) reacts, with the log's words as the caption.
      const blocs = jurySeats(this.c);
      const ids = e.bloc === 'all' || !e.bloc ? [...blocs.values()].flat() : (blocs.get(e.bloc) ?? []);
      view.react(ids, e.cue);
      this.show('', e.text);
      window.setTimeout(() => this.next(), 2200);
      return;
    }
    if (e.kind === 'phase') {
      view.cut('wide');
      this.show('', e.text);
      window.setTimeout(() => this.next(), 1400);
      return;
    }
    const speaker = e.speaker ?? '';
    this.show(this.names.get(speaker) ?? speaker, e.text);
    const cross = this.trial?.state.exam === 'cross';
    const voice = e.lineId ? voiceKey(e.lineId, speaker, this.c.counsel.player, preset()) : undefined;
    const done = view.speak(speaker, e.text, { ...(voice ? { voice } : {}), ...(e.emotion ? { emotion: e.emotion } : {}), cross });
    // Let each line breathe a moment before the next one.
    void done.then(() => window.setTimeout(() => this.next(), 350));
  }

  private show(who: string, text: string): void {
    this.who.textContent = who ? `${who}: ` : '';
    this.caption.replaceChildren(this.who, text);
  }

  close(): void {
    this.closed = true;
    this.queue = [];
    this.view?.dispose();
    this.view = null;
    this.el.remove();
  }
}
