// Chambers: Bench mode's home screen (docs/BENCH.md section 8). A judge's
// docket, court by court: what needs you now, every case with how its
// judgment fared, the reviews between courts, and the bench record. Glass
// panels over the judge's chambers for the court they sit in now
// (art/office/chambers.py: a bound volume on the shelves for each
// judgment, the mementos from the lawyer's career on theirs), or over the
// empty courtroom with 3D scenes off. Tapping a case opens its file, with
// the button that sits it.

import { COURTS, type BenchCareer } from '../rules/benchcareer.ts';
import { benchTally } from '../rules/benchcareer.ts';
import type { Progress, Section } from '../rules/promotion.ts';
import type { DocketEntry } from '../rules/docket.ts';
import type { CareerPath } from '../rules/career.ts';
import { settings } from '../settings.ts';
import { ask } from './dialog.ts';
import { arrive, el, keepFocus } from './dom.ts';
import { gameMenuButton } from './game-menu.ts';
import { setScene } from './scene.ts';
import { setLoops, setMusic } from '../sound/engine.ts';

/** A case's file, as chambers shows it. */
export interface BenchBrief {
  /** "R. v. Dupuis" or "R. v. Dupuis (appeal)". */
  title: string;
  /** The charge or claim, or the grounds for an appeal. */
  charge: string;
  summary: string;
  /** "Provincial Court · judge alone", "King's Bench · jury", "Court of Appeal · from Judge Okafor's trial". */
  court: string;
  difficulty: number;
}

export interface ChambersOptions {
  bench: BenchCareer;
  progress: Progress;
  brief: (id: string) => BenchBrief | null;
  /** Sit a case (or hear an appeal). `fresh` starts again instead of picking up the sitting in progress. */
  onSit: (id: string, fresh: boolean) => void;
  /** Play a scene again: the appointment (0), a court's review (1 or 2), or the end of the term (3). */
  onReplay?: (court: number) => void;
  onBack: () => void;
  /** The lawyer's career: its path, and the mementos for the shelf (by id, in order). */
  path: CareerPath;
  mementos: string[];
  /** The court each judgment on the bench record was given in (1 to 3), in order: a bound volume each. */
  judgments: number[];
}

/** How a judgment fared, as a stamp: the word is always there, never colour alone. */
export const STANDING_WORD: Record<string, string> = { standing: 'Stands', harmless: 'Harmless error', overturned: 'Overturned' };

const COURT_TAB = ['Provincial', "King's Bench", 'Appeal'];

export function renderChambers(root: HTMLElement, opts: ChambersOptions): void {
  // A judge's chambers: a quiet room and the bench's own theme (the set
  // leaves the sound alone: `sound: false` below).
  setLoops(['room.suite']);
  setMusic('music.bench');
  const { bench, progress: prog } = opts;
  // the chambers of the court the judge sits in now; the camera follows the tab
  const room = Math.min(COURTS.length, Math.max(1, prog.stage));
  const live = settings.view3d;
  const aim = (shot: string): void =>
    setScene({ room: 'chambers', shot, path: opts.path, stage: room, sound: false, tallFocus: 0.2, wideFocus: 0.3, mementos: opts.mementos, judgments: opts.judgments.map((court) => ({ court })) });
  const t = benchTally(bench);
  const court = COURTS[Math.min(COURTS.length, prog.stage) - 1] ?? COURTS[0];
  const sitting = bench.sitting?.caseId ?? null;
  let tab: number | 'record' = prog.finished ? 'record' : prog.stage - 1;
  let picked: string | null = null;

  const back = el('button', { class: 'hud__back', type: 'button', 'aria-label': 'Back' }, '‹');
  back.addEventListener('click', opts.onBack);
  const menu = gameMenuButton({
    where: () => 'Chambers',
    help: ['Pick a case from your court’s list and preside over it: rule on the motions and objections, then decide.', 'The Court of Appeal reads every judgment. The ones that stand earn points, and points move you up a court.'],
    leave: { label: 'Back to the start screen', note: 'Your career is saved as you play.', go: opts.onBack },
  });

  const tabs = el('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Your courts' });
  const body = el('div', { class: 'board__content' });
  const panel = el('section', { class: 'glass set__panel board-panel chambers__panel', 'aria-label': 'Your docket' }, tabs, body);

  const draw = (): void => keepFocus(panel, redraw);
  const redraw = (): void => {
    tabs.replaceChildren(
      ...COURT_TAB.map((label, i) => {
        const reached = i < prog.stage;
        return tabButton(label, tab === i, () => {
          tab = i;
          picked = null;
          draw();
        }, !reached);
      }),
      tabButton('Record', tab === 'record', () => {
        tab = 'record';
        picked = null;
        draw();
      }),
    );
    if (picked) body.replaceChildren(fileView(picked));
    else if (tab === 'record') body.replaceChildren(recordView());
    else body.replaceChildren(courtView(tab));
    // the file on the desk, the judgments on their shelves, or the room
    aim(picked ? 'desk' : tab === 'record' ? 'record' : 'room');
    body.scrollTop = 0;
  };

  /** One court: what needs you now, then each case in docket order, the review and any second-chance files. */
  /** How many of the coming cases show before "Show all". */
  const SOON = 4;
  let allComing = false;

  const replay = (court: number): HTMLElement | null => {
    if (!opts.onReplay) return null;
    const b = el('button', { class: 'btn btn--small', type: 'button' }, '▶ Watch it again');
    b.addEventListener('click', () => opts.onReplay?.(court));
    return b;
  };

  const courtView = (i: number): HTMLElement => {
    const n = i + 1;
    const out = el('div', { class: 'chambers__court' });
    const info = COURTS[i];
    out.append(el('p', { class: 'board__intro' }, `${info?.name ?? ''}: ${INTRO[i] ?? ''}`));
    if (n > prog.stage) {
      out.append(el('p', { class: 'board__empty' }, 'Not yet. A judge is appointed here on a record that holds up on appeal.'));
      return out;
    }
    const next = prog.next && sectionsOf(prog, n).some((s) => 'entries' in s && s.entries.some((e) => e.id === prog.next?.id)) ? prog.next : null;
    if (next) out.append(nowCard(next));
    for (const s of sectionsOf(prog, n)) {
      if (s.kind === 'stage') {
        // The court's points against its bar, until its last case decides the promotion.
        const { points, max, threshold } = s.standing ?? { points: 0, max: 0, threshold: 0 };
        const over = s.entries.every((e) => e.status === 'done');
        if (s.standing && !over) {
          const pct = (v: number): string => `${Math.min(100, Math.round((100 * v) / Math.max(1, max)))}%`;
          out.append(
            el(
              'div',
              { class: 'chambers__standing' },
              el('div', { class: 'meter', 'aria-hidden': 'true' }, el('span', { class: 'meter__fill', style: `width:${pct(points)}` }), s.final ? null : el('span', { class: 'meter__bar', style: `left:${pct(threshold)}` })),
              el('p', {}, s.final ? `${points} of ${max} points. The last court: every judgment here is for the record.` : points >= threshold ? `${points} of ${max} points. You have the ${threshold} for promotion; the last case here must hold up too.` : `${points} of ${max} points. ${threshold} earns promotion, if the last case here holds up.`),
            ),
          );
        }
        // What's coming (the next one is on the card above), then the judgments given, newest first.
        const coming = s.entries.filter((e) => e.status !== 'done' && e.id !== next?.id);
        const given = s.entries.filter((e) => e.status === 'done').reverse();
        if (coming.length) {
          out.append(el('h3', { class: 'chambers__h' }, `Coming up · ${coming.length}`), entryList(allComing ? coming : coming.slice(0, SOON)));
          if (!allComing && coming.length > SOON) {
            const more = el('button', { class: 'btn btn--small', type: 'button' }, `Show all ${coming.length}`);
            more.addEventListener('click', () => {
              allComing = true;
              const at = body.scrollTop;
              draw();
              body.scrollTop = at;
            });
            out.append(more);
          }
        }
        if (given.length) out.append(el('h3', { class: 'chambers__h' }, `Judgments given · ${given.length}`), entryList(given));
      } else if (s.kind === 'review') {
        const r = s.review;
        const to = COURTS[r.stage]?.name ?? '';
        out.append(
          el(
            'div',
            { class: 'chambers__review' },
            el('b', {}, r.promoted ? `Appointed to the ${to}` : 'Passed over this time'),
            el('span', {}, r.promoted ? `${r.points} points, and the last judgment held up.` : `${r.short ? `${r.points} points of the ${r.threshold} needed.` : ''}${r.lostMakeOrBreak ? ' The last judgment was overturned.' : ''} ${prog.cleared.includes(r.stage) ? 'Both second-chance files held up, so the appointment isn’t marked late.' : prog.late.includes(r.stage) ? 'You moved up after the second-chance files, marked late.' : 'Sit the second-chance files, then move up.'}`),
            replay(r.stage),
          ),
        );
      } else if (s.kind === 'ending') {
        out.append(el('div', { class: 'chambers__review' }, el('b', {}, 'The bench career is complete'), el('span', {}, 'Every case can still be sat for practice.'), replay(COURTS.length)));
      } else if (s.kind === 'second-chance') {
        out.append(el('h3', { class: 'chambers__h' }, 'Second-chance files'), entryList(s.entries));
      }
    }
    return out;
  };

  /** The case that needs you now, with the button that sits it. */
  const nowCard = (e: DocketEntry): HTMLElement => {
    const b = opts.brief(e.id);
    const go = el('button', { class: 'btn btn--primary', type: 'button' }, sitting === e.id ? 'Back to court' : e.id.startsWith('ca-') ? 'Hear the appeal' : 'Take the bench');
    go.addEventListener('click', () => opts.onSit(e.id, false));
    return el(
      'div',
      { class: 'chambers__now' },
      el('p', { class: 'kicker' }, sitting === e.id ? 'In progress' : 'Next on your docket'),
      el('h2', { class: 'chambers__title' }, b?.title ?? e.title),
      b ? el('p', { class: 'chambers__sub' }, `${b.court} · difficulty ${b.difficulty} of 5`) : null,
      b ? el('p', { class: 'chambers__charge' }, b.charge) : null,
      go,
    );
  };

  const entryList = (entries: DocketEntry[]): HTMLElement =>
    el(
      'ol',
      { class: 'record-list chambers__list' },
      ...entries.map((e) => {
        const label = e.result ? STANDING_WORD[e.result.label] ?? e.result.label : e.status === 'open' ? (sitting === e.id ? 'In progress' : 'Next') : '';
        const row = el(
          'button',
          { class: `record-row chambers__row chambers__row--${e.status}`, type: 'button', disabled: e.status === 'locked' && !e.result },
          e.result || e.status === 'open' ? el('span', { class: `record-row__stamp chambers__stamp--${e.result?.label ?? e.status}` }, label) : null,
          el('span', { class: 'record-row__body' }, el('b', {}, opts.brief(e.id)?.title ?? e.title), el('span', {}, e.result ? `${e.result.points} points` : opts.brief(e.id)?.charge ?? '')),
        );
        row.addEventListener('click', () => {
          picked = e.id;
          draw();
        });
        return el('li', {}, row);
      }),
    );

  /** A case's file in full, with the button that sits it. */
  const fileView = (id: string): HTMLElement => {
    const b = opts.brief(id);
    const entry = prog.sections.flatMap((s) => ('entries' in s ? s.entries : [])).find((e) => e.id === id);
    const backBtn = el('button', { class: 'btn btn--quiet btn--small', type: 'button' }, '‹ Back to the docket');
    backBtn.addEventListener('click', () => {
      picked = null;
      draw();
    });
    const done = !!entry?.result;
    const label = sitting === id ? 'Back to court' : done ? 'Sit it again (practice)' : id.startsWith('ca-') ? 'Hear the appeal' : 'Take the bench';
    const go = el('button', { class: 'btn btn--primary', type: 'button', disabled: entry?.status === 'locked' && !done }, label);
    go.addEventListener('click', async () => {
      const here = sitting === id;
      // One sitting at a time: another one sets it aside, so ask first (an appeal hearing keeps its own place).
      if (sitting && !here && !id.startsWith('ca-') && !(await ask({ title: `Open ${b?.title ?? 'this one'}?`, text: `Your sitting in ${opts.brief(sitting)?.title ?? 'another case'} isn't finished and will be lost.`, yes: 'Open it', no: 'Keep my sitting' }))) return;
      opts.onSit(id, done && !here);
    });
    return el(
      'div',
      { class: 'casefile chambers__file' },
      backBtn,
      el('p', { class: 'kicker' }, b?.court ?? ''),
      el('h2', { class: 'casefile__charge' }, b?.title ?? id),
      b ? el('p', { class: 'casefile__summary' }, el('b', {}, b.charge)) : null,
      b ? el('p', { class: 'casefile__summary' }, b.summary) : null,
      el('p', { class: 'chambers__sub' }, `Difficulty ${b?.difficulty ?? 1} of 5${entry?.result ? ` · ${STANDING_WORD[entry.result.label] ?? ''}, ${entry.result.points} points (practice changes nothing)` : ''}`),
      entry?.status === 'locked' && !done ? el('p', { class: 'board__empty' }, 'It comes up after the cases before it.') : null,
      go,
    );
  };

  /** The bench record: every judgment, newest first. */
  const recordView = (): HTMLElement => {
    if (!bench.record.length) return el('p', { class: 'board__empty' }, 'No judgments yet. Each one goes here, with how it fared on appeal.');
    const rows = el(
      'ol',
      { class: 'record-list' },
      ...bench.record
        .slice()
        .reverse()
        .map((e) =>
          el(
            'li',
            { class: 'record-row' },
            el('span', { class: `record-row__stamp chambers__stamp--${e.standing}` }, STANDING_WORD[e.standing] ?? e.standing),
            el(
              'span',
              { class: 'record-row__body' },
              el('b', {}, e.title),
              el('span', {}, `${e.points} points${e.rulings ? ` · ${e.right} of ${e.rulings} rulings right` : ''}${e.fairness.claim + e.fairness.defence ? ` · stepped in ${times(e.fairness.claim + e.fairness.defence)}` : ''}`),
            ),
          ),
        ),
    );
    return el(
      'div',
      { class: 'chambers__court' },
      prog.finished ? el('div', { class: 'chambers__review' }, el('b', {}, 'The bench career is complete'), el('span', {}, `${t.sittings} judgments, and every case can still be sat for practice.`), replay(COURTS.length)) : null,
      rows,
      el('div', { class: 'chambers__review' }, el('b', {}, 'Your appointment'), el('span', {}, 'The day the Chief Judge swore you in.'), replay(0)),
    );
  };

  draw();
  root.replaceChildren(
    el(
      'div',
      { class: 'screen screen--set play chambers' },
      live ? null : backdrop(),
      el(
        'header',
        { class: 'hud glass' },
        back,
        el('div', { class: 'hud__title' }, el('h1', { class: 'hud__name' }, 'Chambers'), el('span', { class: 'hud__sub' }, court.title)),
        el('span', { class: 'hud__pill' }, `${t.points} points`),
        menu,
      ),
      el(
        'div',
        { class: 'career__tally chambers__tally glass' },
        el('span', {}, el('b', {}, String(t.standing)), ' stand'),
        el('span', {}, el('b', {}, String(t.harmless)), ' harmless'),
        el('span', {}, el('b', {}, String(t.overturned)), ' overturned'),
        el('span', {}, el('b', {}, t.rulings ? `${Math.round((100 * t.right) / t.rulings)}%` : '–'), ' right calls'),
      ),
      el('div', { class: 'set__window', 'aria-hidden': 'true' }),
      panel,
    ),
  );
  arrive(root.firstElementChild, 'chambers');
  window.scrollTo(0, 0);
}

const INTRO = [
  'every stage 1 and 2 case, judge alone. Rule on the motions and objections, run the courtroom, and decide each issue with reasons.',
  'every stage 3 and 4 trial. Juries now, for most of them: charge them on the law, and they decide. The rest are still yours alone.',
  'the written appeals, presiding, and appeals from other judges’ trials. Your vote is one of three.',
];

/** The sections of the progress that belong to one court. */
function sectionsOf(prog: Progress, court: number): Section[] {
  return prog.sections.filter((s) => (s.kind === 'stage' || s.kind === 'second-chance' ? s.stage : s.review.stage) === court);
}

/** "once", "twice", "3 times". */
export const times = (n: number): string => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);

/** An appeal court's votes, side by side: who, which way, and who dissented. */
export function votesView(votes: Record<string, string>, name: (id: string) => string, dissent?: string | null): HTMLElement {
  return el(
    'ul',
    { class: 'votes' },
    ...Object.entries(votes).map(([id, v]) =>
      el('li', { class: `votes__one votes__one--${v}` }, el('span', { class: 'votes__who' }, name(id)), el('b', { class: 'votes__call' }, v === 'allow' ? 'Allow' : 'Dismiss'), dissent === id ? el('span', { class: 'votes__note' }, 'dissenting') : null),
    ),
  );
}

/** How far an issue was proved, as a bar with the mark it had to reach, and what that means in words. */
export function proofRow(name: string, proof: number, bar: number, note: string): HTMLElement {
  return el(
    'li',
    { class: 'proof-row' },
    el('b', {}, name),
    el('span', { class: 'proof-row__num' }, `${proof} of the ${bar} needed`),
    el('div', { class: 'meter', 'aria-hidden': 'true' }, el('span', { class: 'meter__fill', style: `width:${Math.min(100, proof)}%` }), el('span', { class: 'meter__bar', style: `left:${bar}%` })),
    el('span', { class: 'bench-list__why' }, note),
  );
}

function tabButton(label: string, on: boolean, onClick: () => void, disabled = false): HTMLButtonElement {
  const b = el('button', { class: `tabs__tab${on ? ' tabs__tab--on' : ''}`, type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', disabled }, label);
  b.addEventListener('click', onClick);
  return b;
}

/** The empty courtroom behind chambers, the same picture as the home screen's. */
export function backdrop(): HTMLElement {
  const base = import.meta.env.BASE_URL;
  return el(
    'div',
    { class: 'chambers__backdrop', 'aria-hidden': 'true' },
    el(
      'picture',
      {},
      el('source', { media: '(max-aspect-ratio: 11/10), (max-width: 639px)', srcset: `${base}home/court-tall.webp` }),
      el('img', { src: `${base}home/court-wide.webp`, alt: '', width: '1920', height: '1080', decoding: 'async' }),
    ),
    el('div', { class: 'home__scrim' }),
  );
}
