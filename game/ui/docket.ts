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
import { entryName, isChoice, type DocketEntry } from '../rules/docket.ts';
import type { PackSection } from '../rules/catalog.ts';
import type { Junior } from '../rules/firm.ts';
import type { Area, Health, Staff } from '../rules/practice.ts';
import type { Progress, Review, Section } from '../rules/promotion.ts';
import type { CaseMeta } from '../rules/meta.ts';
import { ask } from './dialog.ts';
import { arrive, el, keepFocus } from './dom.ts';
import { gameMenuButton } from './game-menu.ts';
import { openFeedback } from './feedback.ts';
import { setScene } from './scene.ts';
import { takeButton } from '../voice/player.ts';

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
  /** The review's scene; `after` adds the one after the second-chance files (promoted late, or the late mark cleared). */
  reviewScene: (review: Review, after?: 'late' | 'cleared') => { speaker: string; text: string }[];
  /** The case in progress, if any. */
  saved: { caseId: string; title: string; appeal?: boolean; /** Past the intake: there is work in it to lose. */ begun?: boolean } | null;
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
  /** Bench mode, once the career is over (docs/BENCH.md): take the bench, or go back to chambers. */
  onBench?: () => void;
  benchBegun?: boolean;
  /** Extra files from packs (DLC). */
  packs: PackSection[];
  /** Back to the home screen. */
  onHome: () => void;
  /** Play a stage's review (or the ending) again as a scene. */
  onReplay?: (stage: number) => void;
  /** Open on this stage's review (a make-or-break or the last second-chance file just finished). */
  showReview?: number;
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
export function briefOf(c: Pick<CaseMeta, 'cast' | 'kind' | 'playerParty' | 'intake' | 'judge' | 'counsel' | 'difficulty'>): CaseBrief {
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
  if (opts.showReview !== undefined) {
    remembered = null;
    tab = { kind: 'stage', stage: opts.showReview };
  }
  /** A choice opened up to read in full (a file, a junior, a hire), with its button to confirm. */
  let detail: (() => (Node | null)[]) | null = null;
  let focus: Focus = opts.showReview !== undefined ? { kind: 'review', stage: opts.showReview } : (remembered?.focus ?? { kind: 'auto' });
  // A stale memory (a new career, a pack that's gone) falls back to the stage you're in.
  if (tab.kind === 'stage' && !stages.some((s) => s.stage === (tab as { stage: number }).stage)) tab = homeTab;
  if (tab.kind === 'firm' && !firm) tab = homeTab;
  if (tab.kind === 'pack' && !opts.packs[tab.index]) tab = homeTab;

  const button = (label: string, onClick: () => void, cls = 'btn', extra: Record<string, string | boolean | undefined> = {}) => {
    const b = el('button', { class: cls, type: 'button', ...extra }, label);
    b.addEventListener('click', onClick);
    return b;
  };
  const play = async (c: DocketEntry | { id: string; title: string }) => {
    // One case in progress at a time: starting another sets the current one aside.
    // A case whose verdict is in is already on the record: only the appeal is
    // left, and opening another file accepts the verdict (playtest round 2).
    if (saved && saved.caseId !== c.id) {
      const sure = await ask(
        saved.appeal
          ? { title: 'Accept the last verdict?', text: `You haven't decided whether to appeal ${saved.title}. Opening ${c.title} accepts that verdict.`, yes: `Open ${c.title}` }
          : { title: `Start ${c.title}?`, text: `Your unfinished case, ${saved.title}, will be lost.`, yes: 'Start it', no: 'Keep my case' },
      );
      if (!sure) return;
    }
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

  /** The last case of a stage: it decides the promotion (or, in the last stage, the career's last scene). */
  const isMakeOrBreak = (c: DocketEntry, stage: number): boolean => {
    const sec = stages.find((s) => s.stage === stage);
    return !!sec && !c.second && c.number === sec.planned;
  };
  /**
   * The make-or-break and the stage's points, said up front (Kelbo's choice,
   * playtest round 2, finding 26): "Stage points: 80 of 150. 75 needed, then
   * a win here." Only while the stage is still being played.
   */
  const stakes = (c: DocketEntry, stage: number): HTMLElement | null => {
    const sec = stages.find((s) => s.stage === stage);
    if (!sec?.standing || c.second || reviewOf(stage) || endingOf(stage)) return null;
    const { points, max, threshold } = sec.standing;
    const mob = isMakeOrBreak(c, stage);
    if (sec.final) return mob ? el('p', { class: 'folder__note folder__note--stakes' }, el('b', {}, 'Make-or-break: '), 'the last file of your career. Only a win gives it the ending it deserves.') : null;
    const pts = `Stage points: ${points} of ${max}, ${threshold} needed${points >= threshold ? ' (you have them)' : ''}.`;
    return el(
      'p',
      { class: 'folder__note folder__note--stakes' },
      mob ? el('b', {}, 'Make-or-break: ') : null,
      mob ? `only a win here earns the promotion. A deal${opts.path === 'crown' ? ', a withdrawal' : ''} or a loss means two second-chance files first. ` : '',
      pts,
    );
  };

  /** The front page for one case on the docket. */
  const entryFront = (c: DocketEntry, stage: number, kicker: string): (Node | null)[] => {
    if (isChoice(c) && c.slot) return choiceFront(c, stage);
    if (c.status === 'locked') {
      return [
        el('p', { class: 'kicker' }, kicker),
        el('h2', { class: 'folder__title' }, entryName(c)),
        el('p', { class: 'folder__sub' }, c.number === 1 ? `Opens after your stage ${stage - 1} review.` : `Opens when ${entryName({ ...c, number: c.number - 1 }).toLowerCase()} is finished.`),
        stakes(c, stage),
      ];
    }
    const b = opts.brief(c.id);
    const inProgress = saved?.caseId === c.id;
    const appeal = inProgress && saved?.appeal;
    const parts: (Node | null)[] = [
      el('p', { class: 'kicker' }, appeal ? `${entryName(c)} · appeal to decide` : inProgress ? `${entryName(c)} · in progress` : kicker),
      el('h2', { class: 'folder__title' }, c.title),
      c.status === 'done' && c.result ? el('p', { class: `folder__stamp folder__stamp--${c.result.outcome}` }, STAMP[c.result.outcome]) : null,
      b ? el('p', { class: 'folder__sub' }, el('b', {}, `${b.charge}. `), b.summary) : null,
      c.status === 'done' && c.result
        ? el('p', { class: 'folder__note' }, appeal ? `${c.result.label} It's on your record. You can still take it to the Court of Appeal.` : `${c.result.label} Your record keeps this result; playing again is practice.`)
        : null,
      passedNote(c),
      c.status !== 'done' ? stakes(c, stage) : null,
      b && c.status !== 'done' ? meta(b) : null,
    ];
    if (appeal) {
      parts.push(el('div', { class: 'folder__actions' }, button('Decide on the appeal', () => play(c), 'btn btn--primary')));
    } else if (inProgress) {
      parts.push(
        el(
          'div',
          { class: 'folder__actions' },
          button(`Continue ${c.title}`, () => play(c), 'btn btn--primary'),
          button('Start over', async () => {
            if (saved?.begun && !(await ask({ title: `Start ${c.title} over?`, text: 'What you have done in it so far will be lost.', yes: 'Start over', no: 'Keep my place' }))) return;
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
    const other = conflict ? 'The other client goes outside the firm' : own ? 'The other client goes to the firm' : 'The other file goes to a colleague';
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
                button(own ? 'Take this client' : 'Take this file', async () => {
                  if (await ask({ title: `Take ${o.title}?`, text: `${other}, and you can't swap back.`, yes: own ? 'Take this client' : 'Take this file' })) {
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
    const cleared = !r.promoted && opts.progress.cleared.includes(r.stage);
    const why = r.promoted || cleared
      ? `Promoted: ${opts.stageTitle(r.stage + 1)}`
      : late
        ? `Promoted late: ${opts.stageTitle(r.stage + 1)}`
        : `Passed over${r.short && r.lostMakeOrBreak ? ': short of points, and the make-or-break was lost' : r.short ? ': short of points' : ': the make-or-break was lost'}`;
    const scene = [...opts.reviewScene(r), ...(late ? opts.reviewScene(r, 'late') : cleared ? opts.reviewScene(r, 'cleared') : [])];
    return [
      el('p', { class: 'kicker' }, `Stage ${r.stage} review`),
      el('h2', { class: 'folder__title' }, why),
      el('p', { class: 'folder__note' }, `${r.points} of ${r.max} points (${r.threshold} needed). Make-or-break: ${r.makeOrBreak.title}, ${OUTCOME_WORD[r.result.outcome]}.`, cleared ? ' Both second-chance files won: the promotion is not marked late.' : late ? ' Promoted late: winning both second-chance files would have cleared that.' : r.promoted ? '' : ' Two second-chance files come next. Win both and the promotion is on time; otherwise it comes late.'),
      el('div', { class: 'folder__talk' }, ...scene.map((l) => el('p', {}, el('b', {}, `${l.speaker}: `), l.text))),
      replayButton(r.stage),
    ];
  };

  /** "Watch it again": the review or the ending as a scene (suggestion 3). */
  const replayButton = (stage: number): HTMLElement | null => {
    const go = opts.onReplay;
    if (!go) return null;
    return el('div', { class: 'folder__actions' }, button('▶ Watch it again', () => go(stage), 'btn btn--small'));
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
          el('p', { class: 'folder__quote' }, `“${opts.juniorLine(j.lines[0] ?? '')}” `, takeButton(j.lines[0] ?? '')),
          el('p', { class: 'folder__sub' }, j.pitch),
          el(
            'div',
            { class: 'folder__actions' },
            button(`Mentor ${j.name}`, async () => {
              if (await ask({ title: `Mentor ${j.name}?`, text: "You can't change your mind later.", yes: `Mentor ${j.name}` })) {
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
            b.addEventListener('click', async () => {
              if (await ask({ title: `Make your firm known for ${c.label.toLowerCase()}?`, text: "You can't change it later.", yes: `Choose ${c.label.toLowerCase()}` })) f.onChooseFocus(c.area);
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
              el('p', { class: 'folder__quote' }, `“${f.staffLine(s.lines[0] ?? '')}” `, takeButton(s.lines[0] ?? '')),
              el('p', { class: 'folder__sub' }, s.pitch + same),
              el(
                'div',
                { class: 'folder__actions' },
                button(`Hire ${s.name}`, async () => {
                  if (await ask({ title: `Hire ${s.name}?`, text: 'Whoever you hire stays, and helps on every file after this one.', yes: `Hire ${s.name}` })) {
                    detail = null;
                    f.onHire(hiring.slotId, s.id);
                  }
                }, 'btn btn--primary'),
              ),
              backToChoices(),
            ]);
          }),
        ),
        button('Nobody this time', async () => {
          if (await ask({ title: 'Hire nobody this time?', text: 'The chance may come again after your next file.', yes: 'Hire nobody' })) f.onHire(hiring.slotId, null);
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
    el('p', { class: 'folder__note' }, 'Your record stays as it is. Replay any case for practice, or start a new career from the start screen.'),
    opts.onBench && !opts.benchBegun ? el('p', { class: 'folder__note' }, el('b', {}, 'The phone rings. '), 'There is a seat open on the Provincial Court, and your name is on the list.') : null,
    el(
      'div',
      { class: 'folder__actions' },
      opts.onBench ? button(opts.benchBegun ? 'Go to chambers' : 'Take the bench', opts.onBench, 'btn btn--primary') : null,
      opts.onReplay ? button('▶ Watch it again', () => opts.onReplay?.(r.stage), 'btn') : null,
    ),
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

  /**
   * One small file tab in the grid. On a phone a case's tab is compact (its
   * number and one word) so a stage of ten, its review and both second-chance
   * files fit without scrolling (playtest round 2, finding 30); `short` is
   * that version. Wide screens show the full label and the stamp.
   */
  const fileTab = (label: string, sub: string, on: boolean, cls: string, onClick: () => void, stamp?: 'win' | 'partial' | 'loss', short?: { label: string; sub: string; aria?: string }) => {
    const b = el(
      'button',
      { class: `folder__file ${cls}${short ? ' folder__file--case' : ''}${on ? ' folder__file--on' : ''}`, type: 'button', 'aria-pressed': on ? 'true' : 'false', 'aria-label': short?.aria ?? `${label}: ${sub}` },
      el('b', { class: short ? 'folder__long' : '', 'aria-hidden': 'true' }, label),
      el('span', { class: short ? 'folder__long' : '', 'aria-hidden': 'true' }, sub),
      short ? el('b', { class: 'folder__short', 'aria-hidden': 'true' }, short.label) : null,
      short ? el('span', { class: `folder__short${stamp ? ` folder__word--${stamp}` : ''}`, 'aria-hidden': 'true' }, short.sub) : null,
      stamp ? el('i', { class: `folder__mini folder__mini--${stamp}`, 'aria-hidden': 'true' }, STAMP[stamp]) : null,
    );
    b.addEventListener('click', () => {
      detail = null;
      onClick();
    });
    return b;
  };

  /** One word for a compact tab: "Won", "Now", "Locked"... */
  const entryWord = (c: DocketEntry): string => {
    if (saved?.caseId === c.id) return saved.appeal ? 'Appeal' : 'Now';
    if (c.status === 'done') return c.result ? STAMP[c.result.outcome] : 'Done';
    if (c.status === 'locked') return 'Later';
    return isChoice(c) ? 'Pick' : c.id === current?.id ? 'Next' : 'Open';
  };

  const entrySub = (c: DocketEntry, mob = false): string => {
    if (saved?.caseId === c.id) return saved.appeal ? 'Appeal open' : 'In progress';
    if (c.status === 'done') return c.result ? OUTCOME_WORD[c.result.outcome] : 'Done';
    if (c.status === 'locked') return mob ? 'Make-or-break' : 'Not yet';
    return isChoice(c) ? 'Pick one' : mob ? 'Make-or-break' : 'Open now';
  };

  const draw = () => keepFocus(root, redraw);
  const redraw = () => {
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
      else if (tapped) frontParts = entryFront(tapped, stage, second.includes(tapped) ? `Second-chance file ${tapped.number} of ${second.length}` : `Case ${tapped.number} of ${sec.planned}`);
      else if (blocking) frontParts = mentorFront(blocking);
      else if (here) frontParts = entryFront(here, stage, second.includes(here) ? `Second-chance file ${here.number} of ${second.length} · on your desk` : `Case ${here.number} of ${sec.planned} · on your desk`);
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
      tiles = sec.entries.map((e) => {
        const mob = isMakeOrBreak(e, stage);
        const cls = [e.id === current?.id ? 'folder__file--now' : e.status === 'locked' ? 'folder__file--locked' : '', mob ? 'folder__file--mob' : ''].filter(Boolean).join(' ');
        const sub = entrySub(e, mob);
        const aria = `Case ${e.number}${mob ? ', make-or-break' : ''}: ${sub}`;
        return fileTab(`Case ${e.number}`, sub, e.id === shownId, cls, pick(e), e.result?.outcome, { label: `${e.number}${mob ? '★' : ''}`, sub: entryWord(e), aria });
      });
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
          fileTab('Review', review.promoted || opts.progress.late.includes(stage) || opts.progress.cleared.includes(stage) ? 'Promoted' : 'Passed over', focus.kind === 'review', 'folder__file--review', () => {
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
  const leave = () => {
    remembered = null;
    setScene(null);
    opts.onHome();
  };
  back.addEventListener('click', leave);
  const sub = docketSub(opts.path, opts.stageTitle(opts.progress.stage));
  const menu = gameMenuButton({
    where: () => `Your docket · ${sub}`,
    help: ['The front page shows the file that needs you now. The numbered tabs below are the rest of this stage.', 'Every verdict earns record points. Reach the stage’s mark and win the make-or-break case to be promoted.', 'Your desk and Your record are at the bottom.'],
    leave: { label: 'Back to the start screen', note: 'Your career is saved as you play.', go: leave },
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
        el('div', { class: 'hud__title' }, el('h1', { class: 'hud__name' }, 'Your docket'), el('span', { class: 'hud__sub' }, sub)),
        el('span', { class: 'hud__pill', title: opts.recordLine || undefined }, ...(record || 'No verdicts yet').split(' · ').flatMap((part, i, all) => [el('span', {}, i < all.length - 1 ? `${part} ·` : part), ' '])),
        menu,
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
        dockButton('✉', 'Feedback', () => openFeedback(`Your docket · ${docketSub(opts.path, opts.stageTitle(opts.progress.stage))}`)),
      ),
    ),
  );
  draw();
  arrive(root.firstElementChild, 'docket');
}

/** Under "Your docket": the path and the title, without saying "Crown" twice
 *  ("Crown prosecutor", not "Crown · Crown prosecutor"), so it fits on a
 *  phone at larger text (playtest round 2, finding 30). */
function docketSub(path: CareerPath, title: string): string {
  return title.includes(PATH_INFO[path].name) ? title : `${PATH_INFO[path].name} · ${title}`;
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
