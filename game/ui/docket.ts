// The docket: every case on this career's path, as a case folder on your
// desk over the 3D office (game/ui/scene.ts). One screen, no page scroll:
//
//   - a tab for each stage (plus the firm at stage 4, and extra files
//     from packs),
//   - the front of the folder: whatever needs you now (the case in
//     progress, the next file, two files to choose from, a junior or a
//     hire to pick, a stage review, the career's ending once stage 4 is
//     over), or the file you tapped,
//   - a grid of file tabs for the stage, stamped with each result.
//
// Opened from the home screen's Continue (game/ui/home.ts), and where a
// case returns to. The rules underneath (game/rules/docket.ts,
// promotion.ts, firm.ts, practice.ts) are unchanged.
import type { CareerPath } from '../rules/career.ts';
import { isChoice, type DocketEntry } from '../rules/docket.ts';
import type { PackSection } from '../rules/catalog.ts';
import type { Junior } from '../rules/firm.ts';
import type { Area, Health, Staff } from '../rules/practice.ts';
import type { Progress, Review, Section } from '../rules/promotion.ts';
import type { CaseFile } from '../rules/types.ts';
import { el } from './dom.ts';
import { setScene } from './scene.ts';

export interface DocketOptions {
  /** This career's path. */
  path: CareerPath;
  /** The paths on offer while the career can still choose; null once it's chosen for good. */
  paths: CareerPath[] | null;
  onChoosePath: (path: CareerPath) => void;
  /** Every stage on this career's path: its cases, the reviews between, second-chance files. */
  progress: Progress;
  /** Stage titles ("Associate") and the review scenes, as speaker and text. */
  stageTitle: (stage: number) => string;
  reviewScene: (review: Review, late: boolean) => { speaker: string; text: string }[];
  /** The case in progress, if any. */
  saved: { caseId: string; title: string } | null;
  /** Finished cases so far, e.g. "1 won · 0 partial · 0 lost · 100 points"; empty for a new career. */
  recordLine: string;
  /** What the front of the folder says about a case (charge, judge, prep). */
  brief: (caseId: string) => CaseBrief | null;
  onPlay: (caseId: string, fresh: boolean) => void;
  onCareer: () => void;
  /** Open the 3D office. */
  onDesk: () => void;
  /** Stage 3 on: take one file of a slot; a colleague takes the other. */
  onPickFile: (slotId: string, caseId: string) => void;
  /** The junior this career mentors, once chosen. */
  mentor: Junior | null;
  /** The juniors on offer while the career can still choose one; null otherwise. */
  juniors: Junior[] | null;
  juniorLine: (lineId: string) => string;
  onChooseMentor: (juniorId: string) => void;
  /** Stage 4: the founder's own firm; null before it opens. */
  firm: FirmView | null;
  /** The career's ending, once the last stage is over (game/rules/ending.ts); null before. */
  ending: EndingView | null;
  /** Extra files from packs (DLC). */
  packs: PackSection[];
  /** Back to the home screen. */
  onHome: () => void;
}

/** A case file's front page, as the folder shows it. */
export interface CaseBrief {
  charge: string;
  summary: string;
  judge: string;
  /** "Crown", "Defence", "Plaintiff's lawyer", ... and who it is. */
  other: { label: string; name: string };
  prepDays: number;
  difficulty: number;
}

/** The front page of a case file, from the case itself. */
export function briefOf(c: CaseFile): CaseBrief {
  const name = (id: string) => c.cast.find((m) => m.id === id)?.name ?? id;
  const label =
    c.kind === 'civil'
      ? c.playerParty === 'defence'
        ? "Plaintiff's lawyer"
        : "Defendant's lawyer"
      : c.playerParty === 'defence'
        ? 'Crown'
        : 'Defence';
  return {
    charge: c.intake.charge,
    summary: c.intake.summary,
    judge: name(c.judge.id),
    other: { label, name: name(c.counsel.opponent) },
    prepDays: c.intake.prepDays,
    difficulty: c.difficulty,
  };
}

/** The career's ending, as the docket shows it. */
export interface EndingView {
  /** The title the career ends on: "Managing partner". */
  title: string;
  tier: 'founder' | 'named' | 'managing';
  /** Late promotions held the ending below what firm health earned. */
  capped: boolean;
  /** A paragraph of what became of the firm (not voiced). */
  epilogue: string;
  lines: { speaker: string; text: string }[];
}

/** Stage 4: the founder's own firm, as the docket shows it (game/rules/practice.ts). */
export interface FirmView {
  /** The name the founder gave the firm, once given. */
  name: string | null;
  /** Longest name allowed, in characters. */
  nameMax: number;
  onName: (name: string) => void;
  health: Health;
  /** Firm health needed for the next title, if there is one. */
  nextTitle: { title: string; at: number } | null;
  /** The firm's focus, once chosen. */
  focus: { area: Area; label: string } | null;
  /** The focus on offer while it's still to be chosen; null otherwise. */
  focusChoices: { area: Area; label: string; pitch: string }[] | null;
  onChooseFocus: (area: Area) => void;
  /** Everyone hired so far. */
  team: Staff[];
  /** The hire waiting after a finished file: who's on offer. */
  hiring: { slotId: string; staff: Staff[] } | null;
  staffLine: (lineId: string) => string;
  onHire: (slotId: string, staffId: string | null) => void;
}

const STAFF_KIND = { associate: 'Associate', investigator: 'Investigator', paralegal: 'Paralegal' } as const;
const OUTCOME_WORD = { win: 'won', partial: 'partial result', loss: 'lost' } as const;
const OUTCOME_SHORT = { win: 'won', partial: 'a partial result', loss: 'lost' } as const;
const STAMP = { win: 'Won', partial: 'Partial', loss: 'Lost' } as const;

const PATH_INFO: Record<CareerPath, { name: string; role: string }> = {
  defence: { name: 'Defence', role: 'Articling student at Ostrander Bell LLP. Criminal defence and civil suits.' },
  crown: { name: 'Crown', role: 'Junior Crown prosecutor, Northmark Prosecution Service. You carry the burden of proof.' },
};

/** A folder tab: a stage, the firm, or a pack's extra files. */
type Tab = { kind: 'stage'; stage: number } | { kind: 'firm' } | { kind: 'pack'; index: number };

/** What the front of the folder shows. */
type Focus =
  | { kind: 'auto' }
  | { kind: 'entry'; id: string }
  | { kind: 'review'; stage: number };

/** The tab and focus are remembered while the game is open (not saved). */
let remembered: { tab: Tab; focus: Focus } | null = null;

export function renderDocket(root: HTMLElement, opts: DocketOptions): void {
  const saved = opts.saved;
  const firm = opts.firm;
  const next = opts.progress.next;
  const sections = opts.progress.sections;

  // The office, the camera on your desk (the case file, phone and laptop).
  setScene({ room: 'office', shot: 'desk', path: opts.path, stage: opts.progress.stage, firm: firm?.name ?? null, staff: firm?.team.map((s) => s.id) ?? [], tallFocus: 0.2, wideFocus: 0.3 });

  // What has to be settled before the next file can be opened.
  const waiting = opts.juniors ? 'Choose your junior first.' : firm?.focusChoices ? "Choose your firm's focus first." : firm?.hiring ? 'Settle the hire first.' : null;

  // ---- which stage each thing belongs to ----
  const stages = sections.filter((s): s is Extract<Section, { kind: 'stage' }> => s.kind === 'stage');
  const reviewOf = (stage: number) => sections.find((s): s is Extract<Section, { kind: 'review' }> => s.kind === 'review' && s.review.stage === stage)?.review ?? null;
  const secondOf = (stage: number) => sections.find((s): s is Extract<Section, { kind: 'second-chance' }> => s.kind === 'second-chance' && s.stage === stage)?.entries ?? [];
  const endingOf = (stage: number) => sections.find((s): s is Extract<Section, { kind: 'ending' }> => s.kind === 'ending' && s.review.stage === stage)?.review ?? null;
  const allEntries = sections.flatMap((s) => (s.kind === 'review' || s.kind === 'ending' ? [] : s.entries));
  const stageOfEntry = (id: string): number | null => {
    for (const s of sections) if (s.kind !== 'review' && s.kind !== 'ending' && s.entries.some((e) => e.id === id)) return s.stage;
    return null;
  };
  const savedEntry = saved ? allEntries.find((e) => e.id === saved.caseId) : undefined;
  const current = savedEntry ?? next;
  const currentStage = (current && stageOfEntry(current.id)) ?? opts.progress.stage;

  // The tab to open on: a pending firm decision, else the stage you're in.
  const homeTab: Tab = firm && (firm.focusChoices || firm.hiring) ? { kind: 'firm' } : { kind: 'stage', stage: currentStage };
  let tab: Tab = remembered?.tab ?? homeTab;
  /** A choice opened up to read in full (a file, a junior, a hire), with its button to confirm. */
  let detail: (() => (Node | null)[]) | null = null;
  let focus: Focus = remembered?.focus ?? { kind: 'auto' };
  // A stale memory (a new career, a pack that's gone) falls back to the stage you're in.
  if (tab.kind === 'stage' && !stages.some((s) => s.stage === (tab as { stage: number }).stage)) tab = homeTab;
  if (tab.kind === 'firm' && !firm) tab = homeTab;
  if (tab.kind === 'pack' && !opts.packs[tab.index]) tab = homeTab;

  const button = (label: string, onClick: () => void, cls = 'btn', extra: Record<string, string | boolean | undefined> = {}) => {
    const b = el('button', { class: cls, type: 'button', ...extra }, label);
    b.addEventListener('click', onClick);
    return b;
  };
  const play = (c: DocketEntry | { id: string; title: string }) => {
    // One case in progress at a time: starting another sets the current one aside.
    if (saved && saved.caseId !== c.id && !window.confirm(`Your unfinished case, ${saved.title}, will be lost. Start ${c.title}?`)) return;
    remembered = null;
    opts.onPlay(c.id, saved?.caseId === c.id ? false : true);
  };

  // ---- the front of the folder ----

  const meta = (b: CaseBrief): HTMLElement =>
    el(
      'dl',
      { class: 'folder__meta' },
      el('dt', {}, 'Judge'),
      el('dd', {}, b.judge),
      el('dt', {}, b.other.label),
      el('dd', {}, b.other.name),
      el('dt', {}, 'Prep'),
      el('dd', {}, `${b.prepDays} days · difficulty ${b.difficulty} of 5`),
    );

  const passedNote = (c: DocketEntry): HTMLElement | null => {
    const p = c.slot?.passed;
    return p ? el('p', { class: 'folder__note' }, `${p.by} took the other file, ${p.title}: ${OUTCOME_SHORT[p.outcome]}.`) : null;
  };

  /** The front page for one case on the docket. */
  const entryFront = (c: DocketEntry, stage: number, kicker: string): (Node | null)[] => {
    if (isChoice(c) && c.slot) return choiceFront(c, stage);
    if (c.status === 'locked') {
      return [
        el('p', { class: 'kicker' }, kicker),
        el('h2', { class: 'folder__title' }, `Case ${c.number}`),
        el('p', { class: 'folder__sub' }, c.number === 1 ? `Opens after your stage ${stage - 1} review.` : `Opens when case ${c.number - 1} is finished.`),
      ];
    }
    const b = opts.brief(c.id);
    const inProgress = saved?.caseId === c.id;
    const parts: (Node | null)[] = [
      el('p', { class: 'kicker' }, inProgress ? `Case ${c.number} · in progress` : kicker),
      el('h2', { class: 'folder__title' }, c.title),
      c.status === 'done' && c.result ? el('p', { class: `folder__stamp folder__stamp--${c.result.outcome}` }, STAMP[c.result.outcome]) : null,
      b ? el('p', { class: 'folder__sub' }, el('b', {}, `${b.charge}. `), b.summary) : null,
      c.status === 'done' && c.result ? el('p', { class: 'folder__note' }, `${c.result.label} Your record keeps this result; playing again is practice.`) : null,
      passedNote(c),
      b && c.status !== 'done' ? meta(b) : null,
    ];
    if (inProgress) {
      parts.push(
        el(
          'div',
          { class: 'folder__actions' },
          button(`Continue ${c.title}`, () => play(c), 'btn btn--primary'),
          button('Start over', () => {
            remembered = null;
            opts.onPlay(c.id, true);
          }, 'btn btn--quiet'),
        ),
      );
    } else if (c.status === 'open') {
      parts.push(el('div', { class: 'folder__actions' }, button('Open the file', () => play(c), 'btn btn--primary')));
    } else {
      parts.push(el('div', { class: 'folder__actions' }, button('Play again for practice', () => play(c), 'btn')));
    }
    return parts;
  };

  /**
   * One of two or three choices, short enough that both fit on a phone.
   * Tapping it opens it in full on the front of the folder, with the button
   * that makes the choice (and a way back to the others).
   */
  const option = (title: string, line: string, summary: string, full: () => (Node | null)[], disabled = false): HTMLElement => {
    const b = el(
      'button',
      { class: 'folder__option', type: 'button', disabled, 'aria-label': `${title}: read more` },
      el('span', { class: 'folder__opt-title' }, title),
      line ? el('span', { class: 'folder__opt-charge' }, line) : null,
      el('span', { class: 'folder__opt-sum' }, summary),
      el('span', { class: 'folder__opt-more', 'aria-hidden': 'true' }, 'Read more ›'),
    );
    b.addEventListener('click', () => {
      detail = full;
      draw();
    });
    return b;
  };
  const backToChoices = () =>
    button('‹ Back to the choices', () => {
      detail = null;
      draw();
    }, 'folder__link');

  /** Stage 3 on: two files on the desk (or two clients at your own firm). Take one. */
  const choiceFront = (c: DocketEntry, stage: number): (Node | null)[] => {
    const slot = c.slot!;
    const open = c.status === 'open' && !waiting;
    const own = !!firm && stage >= 4;
    // A conflict of interest: the firm can act for only one of them, so the other goes outside the firm.
    const conflict = own && slot.options.some((o) => o.referredTo);
    const kicker = own ? `Case ${c.number} · two clients want you` : `Case ${c.number} · two files on your desk`;
    const rule = conflict
      ? 'The firm can act for only one of them: take one, and the other goes to outside counsel. You can’t swap back.'
      : own
        ? 'Take one. The other client goes to the firm, and you can’t swap back.'
        : `Take one. ${opts.path === 'defence' ? 'A colleague' : 'Another Crown'} takes the other, and you can’t swap back.`;
    const ask = conflict
      ? (title: string) => `Take ${title}? The other client goes outside the firm, and you can't swap back.`
      : own
        ? (title: string) => `Take ${title}? The other client goes to the firm, and you can't swap back.`
        : (title: string) => `Take ${title}? The other file goes to a colleague, and you can't swap back.`;
    return [
      el('p', { class: 'kicker' }, kicker),
      el('p', { class: 'folder__sub' }, c.status === 'locked' ? `Opens when case ${c.number - 1} is finished.` : waiting && c.status === 'open' ? waiting : rule),
      el(
        'div',
        { class: 'folder__pair' },
        ...slot.options.map((o) =>
          option(o.title, `${o.charge} · difficulty ${o.difficulty}`, o.summary, () => {
            const b = opts.brief(o.id);
            return [
              el('p', { class: 'kicker' }, kicker),
              el('h2', { class: 'folder__title' }, o.title),
              el('p', { class: 'folder__sub' }, el('b', {}, `${o.charge}. `), o.summary),
              b ? meta(b) : null,
              el(
                'div',
                { class: 'folder__actions' },
                button(own ? 'Take this client' : 'Take this file', () => {
                  if (window.confirm(ask(o.title))) {
                    detail = null;
                    opts.onPickFile(slot.id, o.id);
                  }
                }, 'btn btn--primary', { disabled: !open }),
              ),
              backToChoices(),
            ];
          }),
        ),
      ),
    ];
  };

  /** The review at the end of a stage. */
  const reviewFront = (r: Review): (Node | null)[] => {
    const late = !r.promoted && opts.progress.late.includes(r.stage);
    const why = r.promoted
      ? `Promoted: ${opts.stageTitle(r.stage + 1)}`
      : late
        ? `Promoted late: ${opts.stageTitle(r.stage + 1)}`
        : `Passed over${r.short && r.lostMakeOrBreak ? ': short of points, and the make-or-break was lost' : r.short ? ': short of points' : ': the make-or-break was lost'}`;
    const scene = [...opts.reviewScene(r, false), ...(late ? opts.reviewScene(r, true) : [])];
    return [
      el('p', { class: 'kicker' }, `Stage ${r.stage} review`),
      el('h2', { class: 'folder__title' }, why),
      el('p', { class: 'folder__note' }, `${r.points} of ${r.max} points (${r.threshold} needed). Make-or-break: ${r.makeOrBreak.title}, ${OUTCOME_WORD[r.result.outcome]}.`),
      el('div', { class: 'folder__talk' }, ...scene.map((l) => el('p', {}, el('b', {}, `${l.speaker}: `), l.text))),
    ];
  };

  /** Stage 3: choose the junior to mentor (once, before the stage's first file). */
  const mentorFront = (juniors: Junior[]): (Node | null)[] => [
    el('p', { class: 'kicker' }, `Stage ${currentStage} · before your first file`),
    el('h2', { class: 'folder__title' }, 'Choose a junior to mentor'),
    el('p', { class: 'folder__sub' }, 'They sit second chair on every file from now on, and bring one thing with them. You only choose once.'),
    el(
      'div',
      { class: 'folder__pair' },
      ...juniors.map((j) =>
        option(j.name, j.role, j.pitch, () => [
          el('p', { class: 'kicker' }, 'A junior to mentor'),
          el('h2', { class: 'folder__title' }, j.name),
          el('p', { class: 'folder__note' }, j.role),
          el('p', { class: 'folder__quote' }, `“${opts.juniorLine(j.lines[0] ?? '')}”`),
          el('p', { class: 'folder__sub' }, j.pitch),
          el(
            'div',
            { class: 'folder__actions' },
            button(`Mentor ${j.name}`, () => {
              if (window.confirm(`Mentor ${j.name}? You can't change your mind later.`)) {
                detail = null;
                opts.onChooseMentor(j.id);
              }
            }, 'btn btn--primary'),
          ),
          backToChoices(),
        ]),
      ),
    ),
  ];

  /** A new career can switch paths until the first case starts. */
  const pathSwitch = (): HTMLElement | null => {
    const other = opts.paths?.find((p) => p !== opts.path);
    if (!other) return null;
    return button(`Switch to the ${PATH_INFO[other].name} path`, () => {
      remembered = null;
      opts.onChoosePath(other);
    }, 'folder__link');
  };

  /** Stage 4: the founder's own firm. Health and title, focus, staff, and the hire. */
  const firmFront = (f: FirmView): (Node | null)[] => {
    const health = el(
      'div',
      { class: 'meter firm__health', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(f.health.value), 'aria-label': `Firm health, ${f.health.value} of 100` },
      el('span', { class: 'meter__fill', style: `width:${f.health.value}%` }),
      f.nextTitle ? el('span', { class: 'meter__bar', style: `left:${f.nextTitle.at}%` }) : null,
    );
    const head: (Node | null)[] = [
      el('p', { class: 'kicker' }, f.name ?? 'Your firm'),
      el('h2', { class: 'folder__title' }, `${f.health.title} · health ${f.health.value}`),
      health,
      el('p', { class: 'folder__note' }, f.nextTitle ? `${f.nextTitle.title} at ${f.nextTitle.at}. ` : '', 'Your own wins count most; the files your firm takes count too.'),
    ];
    if (f.focusChoices) {
      return [
        ...head,
        el('p', { class: 'folder__sub' }, el('b', {}, 'What is your firm known for? '), 'You choose once. It shapes which files your firm is best at.'),
        el(
          'div',
          { class: 'folder__pair folder__pair--three' },
          ...f.focusChoices.map((c) => {
            const b = el('button', { class: 'folder__option', type: 'button' }, el('span', { class: 'folder__opt-title' }, c.label), el('span', { class: 'folder__opt-sum folder__opt-sum--full' }, c.pitch));
            b.addEventListener('click', () => {
              if (window.confirm(`Make your firm known for ${c.label.toLowerCase()}? You can't change it later.`)) f.onChooseFocus(c.area);
            });
            return b;
          }),
        ),
      ];
    }
    if (f.hiring) {
      const hiring = f.hiring;
      return [
        ...head,
        el('p', { class: 'folder__sub' }, el('b', {}, 'Room for one more. '), 'Whoever you hire stays, and helps on every file after this one.'),
        el(
          'div',
          { class: 'folder__pair' },
          ...hiring.staff.map((s) => {
            // Prep days add up (to a cap); a second chair or a reader of the room doesn't double.
            const same = s.perk && s.perk !== 'prep-day' && opts.mentor?.perk === s.perk ? ` Your junior, ${opts.mentor.name}, already does this for you.` : '';
            const role = `${s.role.charAt(0).toUpperCase()}${s.role.slice(1)}`;
            return option(s.name, role, s.pitch + same, () => [
              el('p', { class: 'kicker' }, 'Room for one more'),
              el('h2', { class: 'folder__title' }, s.name),
              el('p', { class: 'folder__note' }, role),
              el('p', { class: 'folder__quote' }, `“${f.staffLine(s.lines[0] ?? '')}”`),
              el('p', { class: 'folder__sub' }, s.pitch + same),
              el(
                'div',
                { class: 'folder__actions' },
                button(`Hire ${s.name}`, () => {
                  if (window.confirm(`Hire ${s.name}?`)) {
                    detail = null;
                    f.onHire(hiring.slotId, s.id);
                  }
                }, 'btn btn--primary'),
              ),
              backToChoices(),
            ]);
          }),
        ),
        button('Nobody this time', () => {
          if (window.confirm('Hire nobody this time? The chance may come again after your next file.')) f.onHire(hiring.slotId, null);
        }, 'btn btn--quiet'),
      ];
    }
    return [
      ...head,
      f.focus ? el('p', { class: 'folder__sub' }, `Known for: ${f.focus.label}.`) : null,
      el('p', { class: 'folder__sub' }, f.team.length ? `On staff: ${f.team.map((s) => `${s.name} (${STAFF_KIND[s.kind].toLowerCase()})`).join(', ')}.` : 'No one on staff yet. A contract lawyer takes the clients you pass.'),
      firmNameForm(f),
    ];
  };

  /** The career is over: the title it ends on, what became of the firm, and the last words. */
  const endingFront = (r: Review, e: EndingView): (Node | null)[] => [
    el('p', { class: 'kicker' }, 'The end of your career'),
    el('h2', { class: 'folder__title' }, e.title),
    el(
      'p',
      { class: 'folder__note' },
      `Stage ${r.stage}: ${r.points} of ${r.max} points. Make-or-break: ${r.makeOrBreak.title}, ${OUTCOME_WORD[r.result.outcome].toLowerCase()}.`,
      e.capped ? ' Firm health earned more, but the years you were promoted late held it back.' : '',
    ),
    el('p', { class: 'folder__sub' }, e.epilogue),
    el('div', { class: 'folder__talk' }, ...e.lines.map((l) => el('p', {}, el('b', {}, `${l.speaker}: `), l.text))),
    el('p', { class: 'folder__note' }, 'Your record stays as it is. Replay any case for practice, or start a new career from Your record.'),
  ];

  // ---- the parts that redraw when a tab or file is tapped ----
  const tabsNav = el('div', { class: 'folder__tabs', role: 'tablist', 'aria-label': 'Your docket' });
  const front = el('div', { class: 'folder__front', role: 'tabpanel', 'aria-live': 'polite' });
  const files = el('div', { class: 'folder__files' });

  const sameTab = (a: Tab, b: Tab) => a.kind === b.kind && (a.kind !== 'stage' || a.stage === (b as { stage: number }).stage) && (a.kind !== 'pack' || a.index === (b as { index: number }).index);

  const drawTabs = () => {
    const make = (t: Tab, label: string, title: string, locked = false) => {
      const on = sameTab(t, tab);
      const b = el('button', { class: `folder__tab${on ? ' folder__tab--on' : ''}${locked ? ' folder__tab--locked' : ''}`, type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', 'aria-label': title }, label);
      b.addEventListener('click', () => {
        tab = t;
        focus = { kind: 'auto' };
        detail = null;
        draw();
      });
      return b;
    };
    const tabs: (HTMLElement | null)[] = [
      ...stages.map((s) => {
        const on = tab.kind === 'stage' && tab.stage === s.stage;
        return make({ kind: 'stage', stage: s.stage }, on ? `Stage ${s.stage}` : String(s.stage), `Stage ${s.stage}: ${opts.stageTitle(s.stage)}${s.open ? '' : ' (not open yet)'}`, !s.open);
      }),
      firm ? make({ kind: 'firm' }, 'Firm', 'Your firm') : null,
      ...opts.packs.map((p, i) => make({ kind: 'pack', index: i }, 'Extras', `Extra files: ${p.pack.title}`, !p.open)),
    ];
    tabsNav.replaceChildren(...tabs.filter((t): t is HTMLElement => !!t));
  };

  /** One small file tab in the grid. */
  const fileTab = (label: string, sub: string, on: boolean, cls: string, onClick: () => void, stamp?: 'win' | 'partial' | 'loss') => {
    const b = el(
      'button',
      { class: `folder__file ${cls}${on ? ' folder__file--on' : ''}`, type: 'button', 'aria-pressed': on ? 'true' : 'false' },
      el('b', {}, label),
      el('span', {}, sub),
      stamp ? el('i', { class: `folder__mini folder__mini--${stamp}` }, STAMP[stamp]) : null,
    );
    b.addEventListener('click', () => {
      detail = null;
      onClick();
    });
    return b;
  };

  const entrySub = (c: DocketEntry): string => {
    if (saved?.caseId === c.id) return 'In progress';
    if (c.status === 'done') return c.result ? OUTCOME_WORD[c.result.outcome] : 'Done';
    if (c.status === 'locked') return 'Not yet';
    return isChoice(c) ? 'Pick one' : 'Open now';
  };

  const draw = () => {
    remembered = { tab, focus };
    drawTabs();
    let frontParts: (Node | null)[] = [];
    let tiles: HTMLElement[] = [];

    if (tab.kind === 'firm' && firm) {
      frontParts = firmFront(firm);
    } else if (tab.kind === 'pack') {
      const p = opts.packs[tab.index]!;
      const picked = focus.kind === 'entry' ? p.cases.find((c) => c.id === (focus as { id: string }).id) : undefined;
      if (picked) {
        const b = opts.brief(picked.id);
        frontParts = [
          el('p', { class: 'kicker' }, `Extra file · ${p.pack.title}`),
          el('h2', { class: 'folder__title' }, picked.title),
          b ? el('p', { class: 'folder__sub' }, el('b', {}, `${b.charge}. `), b.summary) : null,
          b ? meta(b) : null,
          el('div', { class: 'folder__actions' }, button(saved?.caseId === picked.id ? `Continue ${picked.title}` : 'Open the file', () => play(picked), 'btn btn--primary', { disabled: !p.open })),
        ];
      } else {
        frontParts = [
          el('p', { class: 'kicker' }, 'Extra files'),
          el('h2', { class: 'folder__title' }, p.pack.title),
          el('p', { class: 'folder__sub' }, p.open ? p.pack.description : `Opens at stage ${p.pack.opensAt}.`),
          el('p', { class: 'folder__note' }, 'Extra files sit outside the stage reviews. Pick one below.'),
        ];
      }
      tiles = p.cases.map((c, i) =>
        fileTab(`File ${i + 1}`, p.open ? c.title : 'Not yet', focus.kind === 'entry' && focus.id === c.id, '', () => {
          focus = { kind: 'entry', id: c.id };
          draw();
        }),
      );
    } else if (tab.kind === 'stage') {
      const stage = tab.stage;
      const sec = stages.find((s) => s.stage === stage)!;
      const review = reviewOf(stage);
      const ending = opts.ending ? endingOf(stage) : null;
      const second = secondOf(stage);
      const entries = [...sec.entries, ...second];
      // What the front shows: the tapped file, else what needs you in this stage.
      const tapped = focus.kind === 'entry' ? entries.find((e) => e.id === (focus as { id: string }).id) : undefined;
      const here = current && entries.includes(current) ? current : undefined;
      const blocking = stage === currentStage && opts.juniors ? opts.juniors : null;
      if (focus.kind === 'review' && ending && opts.ending) frontParts = endingFront(ending, opts.ending);
      else if (focus.kind === 'review' && review) frontParts = reviewFront(review);
      else if (tapped) frontParts = entryFront(tapped, stage, second.includes(tapped) ? 'Second-chance file' : `Case ${tapped.number} of ${sec.planned}`);
      else if (blocking) frontParts = mentorFront(blocking);
      else if (here) frontParts = entryFront(here, stage, second.includes(here) ? 'Second-chance file · on your desk' : `Case ${here.number} of ${sec.planned} · on your desk`);
      else if (ending && opts.ending) frontParts = endingFront(ending, opts.ending);
      else if (review && !second.some((e) => e.status !== 'done')) frontParts = reviewFront(review);
      else if (!sec.open) {
        frontParts = [
          el('p', { class: 'kicker' }, `Stage ${stage}`),
          el('h2', { class: 'folder__title' }, opts.stageTitle(stage)),
          el('p', { class: 'folder__sub' }, `Opens after your stage ${stage - 1} review.`),
        ];
      } else {
        frontParts = [
          el('p', { class: 'kicker' }, `Stage ${stage}`),
          el('h2', { class: 'folder__title' }, opts.stageTitle(stage)),
          el('p', { class: 'folder__sub' }, 'Every file in this stage so far is on your record. Tap one to see it, or play it again for practice.'),
        ];
      }
      // A new career: the path can still change, from the front of the first file.
      if (opts.paths && stage === currentStage) frontParts.push(pathSwitch());
      if (stage >= 3 && opts.mentor && !blocking) frontParts.push(el('p', { class: 'folder__note' }, `Your junior: ${opts.mentor.name}.`));

      const pick = (e: DocketEntry) => () => {
        focus = { kind: 'entry', id: e.id };
        draw();
      };
      const shownId = tapped?.id ?? (focus.kind === 'auto' && !blocking ? here?.id : undefined);
      tiles = sec.entries.map((e) =>
        fileTab(`Case ${e.number}`, entrySub(e), e.id === shownId, e.id === current?.id ? 'folder__file--now' : e.status === 'locked' ? 'folder__file--locked' : '', pick(e), e.result?.outcome),
      );
      const unwritten = sec.planned - sec.entries.length;
      if (unwritten > 0) tiles.push(el('div', { class: 'folder__file folder__file--unwritten' }, el('b', {}, unwritten === 1 ? `Case ${sec.planned}` : `Cases ${sec.entries.length + 1}–${sec.planned}`), el('span', {}, 'Being written')));
      if (ending && opts.ending) {
        tiles.push(
          fileTab('Ending', opts.ending.title, focus.kind === 'review', 'folder__file--review', () => {
            focus = { kind: 'review', stage };
            draw();
          }),
        );
      }
      if (review) {
        tiles.push(
          fileTab('Review', review.promoted || opts.progress.late.includes(stage) ? 'Promoted' : 'Passed over', focus.kind === 'review', 'folder__file--review', () => {
            focus = { kind: 'review', stage };
            draw();
          }),
        );
      }
      second.forEach((e, i) =>
        tiles.push(fileTab(`Second ${i + 1}`, entrySub(e), e.id === shownId, e.id === current?.id ? 'folder__file--now' : e.status === 'locked' ? 'folder__file--locked' : '', pick(e), e.result?.outcome)),
      );
    }
    if (detail) frontParts = detail();
    front.replaceChildren(...frontParts.filter((p): p is Node => !!p));
    front.scrollTop = 0;
    files.replaceChildren(...tiles);
    files.hidden = tiles.length === 0;
  };

  // ---- the screen ----
  const back = el('button', { class: 'hud__back', type: 'button', 'aria-label': 'Back to the home screen' }, '‹');
  back.addEventListener('click', () => {
    remembered = null;
    setScene(null);
    opts.onHome();
  });
  const record = opts.recordLine.replace(/ · \d+ points$/, '');
  const dockButton = (icon: string, label: string, onClick: () => void) => {
    const b = el('button', { class: 'dock__btn', type: 'button' }, el('span', { class: 'dock__icon', 'aria-hidden': 'true' }, icon), label);
    b.addEventListener('click', onClick);
    return b;
  };

  root.replaceChildren(
    el(
      'div',
      { class: 'screen screen--set docket' },
      el(
        'header',
        { class: 'hud glass' },
        back,
        el('div', { class: 'hud__title' }, el('h1', { class: 'hud__name' }, 'Your docket'), el('span', { class: 'hud__sub' }, `${PATH_INFO[opts.path].name} · ${opts.stageTitle(opts.progress.stage)}`)),
        el('span', { class: 'hud__pill', title: opts.recordLine || undefined }, record || 'No verdicts yet'),
      ),
      el('div', { class: 'set__window', 'aria-hidden': 'true' }),
      el('section', { class: 'folder glass', 'aria-label': 'Case folder' }, tabsNav, front, files),
      el(
        'nav',
        { class: 'dock', 'aria-label': 'More' },
        dockButton('▤', 'Your desk', () => {
          remembered = null;
          setScene(null);
          opts.onDesk();
        }),
        dockButton('★', 'Your record', () => {
          setScene(null);
          opts.onCareer();
        }),
      ),
    ),
  );
  draw();
}

/** Name the firm (or rename it). The name shows on the docket and in the ending; voiced lines say "the firm". */
function firmNameForm(firm: FirmView): HTMLElement {
  const input = el('input', { id: 'firm-name', type: 'text', maxlength: String(firm.nameMax), autocomplete: 'off', placeholder: 'e.g. Carrow Street Defence' }) as HTMLInputElement;
  input.value = firm.name ?? '';
  const form = el(
    'form',
    { class: 'firm__name' },
    el('label', { for: 'firm-name' }, firm.name ? 'Firm name' : 'Name your firm'),
    input,
    el('button', { class: 'btn', type: 'submit' }, firm.name ? 'Rename' : 'Save name'),
  );
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (input.value.trim()) firm.onName(input.value);
  });
  return form;
}
