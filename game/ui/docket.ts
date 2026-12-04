// The docket: every case on this career's path, stage by stage, with the
// review at the end of each stage, the second-chance files, stage 3's
// file choices and junior, stage 4's own firm (name, focus, hires, firm
// health), the career's ending once stage 4 is over, and pack files. Opened from the home screen's
// Continue (game/ui/home.ts), and where a case returns to.
import type { CareerPath } from '../rules/career.ts';
import { isChoice, type DocketEntry } from '../rules/docket.ts';
import type { PackSection } from '../rules/catalog.ts';
import type { Junior } from '../rules/firm.ts';
import type { Area, Health, Staff } from '../rules/practice.ts';
import type { Progress, Review } from '../rules/promotion.ts';
import { el } from './dom.ts';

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

const PATH_INFO: Record<CareerPath, { name: string; path: string; role: string }> = {
  defence: { name: 'Defence', path: 'defence path', role: 'Articling student at Ostrander Bell LLP. Criminal defence and civil suits.' },
  crown: { name: 'Crown', path: 'Crown path', role: 'Junior Crown prosecutor, Northmark Prosecution Service. You carry the burden of proof.' },
};

export function renderDocket(root: HTMLElement, opts: DocketOptions): void {
  // The case in progress comes first; then every case on the docket.
  const saved = opts.saved;
  const resume = saved ? el('button', { class: 'btn btn--primary', type: 'button' }, `Continue ${saved.title}`) : null;
  resume?.addEventListener('click', () => opts.onPlay(saved!.caseId, false));
  const restart = saved ? el('button', { class: 'btn btn--quiet', type: 'button' }, `Start ${saved.title} over`) : null;
  restart?.addEventListener('click', () => opts.onPlay(saved!.caseId, true));

  const next = opts.progress.next;
  const OUTCOME_SHORT = { win: 'won', partial: 'a partial result', loss: 'lost' } as const;
  /** A slot that offers two files: pick one while it's open; afterwards, what the colleague did with the other. */
  const slotNote = (c: DocketEntry): HTMLElement | null => {
    const p = c.slot?.passed;
    return p ? el('p', { class: 'muted slot__passed' }, `${p.by} took the other file, ${p.title}: ${OUTCOME_SHORT[p.outcome]}.`) : null;
  };
  const firm = opts.firm;
  // What has to be settled before the next pair of files can be opened.
  const waiting = opts.juniors ? 'Choose your junior first.' : firm?.focusChoices ? "Choose your firm's focus first." : firm?.hiring ? 'Settle the hire first.' : null;
  const choiceCard = (c: DocketEntry, stage: number): HTMLElement => {
    const slot = c.slot!;
    const open = c.status === 'open' && !waiting;
    // Stage 4: two clients want the founder; the other one goes to the firm.
    const own = !!firm && stage >= 4;
    // A conflict of interest: the firm can act for only one of them, so the other goes outside the firm.
    const conflict = own && slot.options.some((o) => o.referredTo);
    const kicker = conflict
      ? `Case ${c.number}: two clients want you, and the firm can act for only one. The other goes to outside counsel.`
      : own
      ? `Case ${c.number}: two clients want you. Take one; the firm takes the other.`
      : `Case ${c.number}: two files on your desk. Take one; ${opts.path === 'defence' ? 'a colleague' : 'another Crown'} takes the other.`;
    const ask = conflict
      ? (title: string) => `Take ${title}? The other client goes outside the firm, and you can't swap back.`
      : own ? (title: string) => `Take ${title}? The other client goes to the firm, and you can't swap back.` : (title: string) => `Take ${title}? The other file goes to a colleague, and you can't swap back.`;
    return el(
      'div',
      { class: 'card stack slot' },
      el('p', { class: 'kicker' }, kicker),
      ...slot.options.map((o) => {
        const b = el(
          'button',
          { class: 'card choice', type: 'button', disabled: !open },
          el('span', {}, el('b', {}, o.title), ` · difficulty ${o.difficulty}`, el('br', {}), el('span', { class: 'muted' }, o.charge), el('br', {}), o.summary),
        );
        b.addEventListener('click', () => {
          if (window.confirm(ask(o.title))) opts.onPickFile(slot.id, o.id);
        });
        return b;
      }),
      c.status === 'locked' ? el('p', { class: 'muted' }, `Opens when case ${c.number - 1} is finished.`) : null,
      waiting && c.status === 'open' ? el('p', { class: 'muted' }, waiting) : null,
    );
  };
  const caseButton = (c: DocketEntry, firstLocked: string, stage = 0): HTMLElement => {
    if (isChoice(c) && c.slot) return choiceCard(c, stage);
    const isNext = !saved && c === next;
    const label =
      c.status === 'done' && c.result
        ? `Case ${c.number}: ${c.title} · ${OUTCOME_WORD[c.result.outcome]} (play again for practice)`
        : c.status === 'locked'
          ? c.number === 1
            ? `Case 1: ${firstLocked}`
            : `Case ${c.number}: opens when case ${c.number - 1} is finished`
          : `Play case ${c.number}: ${c.title}`;
    const b = el('button', { class: isNext ? 'btn btn--primary' : 'btn', type: 'button', disabled: c.status === 'locked' }, label);
    b.addEventListener('click', () => {
      // One case in progress at a time: starting another sets the current one aside.
      if (saved && saved.caseId !== c.id && !window.confirm(`Your unfinished case, ${saved.title}, will be lost. Start ${c.title}?`)) return;
      opts.onPlay(c.id, saved?.caseId === c.id ? false : true);
    });
    const note = slotNote(c);
    return note ? el('div', { class: 'stack' }, b, note) : b;
  };

  // The docket: each stage's cases, the review at the end of each stage, and
  // the second-chance files after being passed over.
  const docket = opts.progress.sections.map((sec) => {
    if (sec.kind === 'stage') {
      const unwritten = sec.planned - sec.entries.length;
      const prev = sec.stage - 1;
      return el(
        'section',
        { class: 'stack' },
        el('h2', { class: 'title__docket' }, `Stage ${sec.stage}: ${opts.stageTitle(sec.stage)}`),
        ...sec.entries.map((c) => caseButton(c, `opens after your stage ${prev} review`, sec.stage)),
        unwritten > 0 ? el('p', { class: 'muted' }, `${sec.entries.length ? `${unwritten} more ${unwritten === 1 ? 'case is' : 'cases are'}` : `All ${sec.planned} cases are`} being written.`) : null,
      );
    }
    if (sec.kind === 'second-chance') {
      return el(
        'section',
        { class: 'stack' },
        el('h3', { class: 'title__docket' }, 'Second-chance files'),
        ...sec.entries.map((c) => caseButton(c, '')),
      );
    }
    if (sec.kind === 'ending') {
      // The career is over: the title it ends on, what became of the firm, and the last words.
      const r = sec.review;
      const e = opts.ending;
      if (!e) return null;
      return el(
        'section',
        { class: `card result result--${e.tier === 'managing' ? 'win' : e.tier === 'named' ? 'partial' : 'loss'}`, 'aria-labelledby': 'ending-h' },
        el('p', { class: 'kicker' }, 'The end of your career'),
        el('h3', { id: 'ending-h' }, e.title),
        el(
          'p',
          { class: 'muted' },
          `Stage ${r.stage}: ${r.points} of ${r.max} points. Make-or-break: ${r.makeOrBreak.title}, ${OUTCOME_WORD[r.result.outcome]}.`,
          e.capped ? ' Firm health earned more, but the years you were promoted late held it back.' : '',
        ),
        el('p', {}, e.epilogue),
        el('div', { class: 'talk' }, ...e.lines.map((l) => el('p', { class: 'talk__line' }, el('b', {}, `${l.speaker}: `), l.text))),
        el('p', { class: 'muted' }, 'Your record stays as it is. You can replay any case for practice, or start a new career from the home screen.'),
      );
    }
    const r = sec.review;
    const late = !r.promoted && opts.progress.late.includes(r.stage);
    const why = r.promoted
      ? `Promoted: ${opts.stageTitle(r.stage + 1)}.`
      : late
        ? `Promoted late, after the second-chance files: ${opts.stageTitle(r.stage + 1)}.`
        : `Passed over${r.short && r.lostMakeOrBreak ? ': short of points, and the make-or-break case was lost' : r.short ? ': short of points' : ': the make-or-break case was lost'}.`;
    const scene = opts.reviewScene(r, false);
    const lateScene = late ? opts.reviewScene(r, true) : [];
    return el(
      'section',
      { class: `card result result--${r.promoted ? 'win' : late ? 'partial' : 'loss'}` },
      el('p', { class: 'kicker' }, `Stage ${r.stage} review`),
      el('h3', {}, why),
      el('p', { class: 'muted' }, `${r.points} of ${r.max} points (${r.threshold} needed). Make-or-break: ${r.makeOrBreak.title}, ${OUTCOME_WORD[r.result.outcome]}.`),
      el('div', { class: 'talk' }, ...[...scene, ...lateScene].map((l) => el('p', { class: 'talk__line' }, el('b', {}, `${l.speaker}: `), l.text))),
    );
  });

  // Stage 3 on: choose the junior to mentor (once, before the stage's first file).
  const mentorPicker = opts.juniors
    ? el(
        'section',
        { class: 'stack', 'aria-labelledby': 'junior-h' },
        el('h2', { class: 'title__docket', id: 'junior-h' }, 'Choose a junior to mentor'),
        el('p', { class: 'muted' }, 'They sit second chair on every file from now on, and bring one thing with them. You can only choose once.'),
        ...opts.juniors.map((j) => {
          const b = el(
            'button',
            { class: 'card choice', type: 'button' },
            el('span', {}, el('b', {}, j.name), ` · ${j.role}`, el('br', {}), `“${opts.juniorLine(j.lines[0] ?? '')}”`, el('br', {}), el('span', { class: 'muted' }, j.pitch)),
          );
          b.addEventListener('click', () => {
            if (window.confirm(`Mentor ${j.name}? You can't change your mind later.`)) opts.onChooseMentor(j.id);
          });
          return b;
        }),
      )
    : opts.mentor
      ? el('p', { class: 'muted' }, `Your junior: ${opts.mentor.name}. ${opts.mentor.pitch}`)
      : null;

  // Stage 4: the founder's own firm. Its health and title, the focus (chosen
  // once), the people on staff, and the hire after each finished file.
  const firmSection = firm
    ? el(
        'section',
        { class: 'stack', 'aria-labelledby': 'firm-h' },
        el('h2', { class: 'title__docket', id: 'firm-h' }, firm.name ?? 'Your firm'),
        el(
          'div',
          { class: 'card stack' },
          firmNameForm(firm),
          el('p', {}, el('b', {}, firm.health.title), ` · firm health ${firm.health.value} of 100`),
          // The bar marks the health the next title needs.
          el(
            'div',
            { class: 'meter firm__health', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(firm.health.value), 'aria-label': `Firm health, ${firm.health.value} of 100` },
            el('span', { class: 'meter__fill', style: `width:${firm.health.value}%` }),
            firm.nextTitle ? el('span', { class: 'meter__bar', style: `left:${firm.nextTitle.at}%` }) : null,
          ),
          el(
            'p',
            { class: 'muted' },
            firm.nextTitle ? `${firm.nextTitle.title} at ${firm.nextTitle.at}. ` : '',
            'Your own wins count most; the files your firm takes count too.',
          ),
          firm.focus ? el('p', {}, `Known for: ${firm.focus.label}.`) : null,
          el('p', { class: 'muted' }, firm.team.length ? `On staff: ${firm.team.map((s) => `${s.name} (${STAFF_KIND[s.kind].toLowerCase()})`).join(', ')}.` : 'No one on staff yet. A contract lawyer takes the clients you pass.'),
        ),
        firm.focusChoices
          ? el(
              'div',
              { class: 'stack' },
              el('h3', { class: 'title__docket' }, 'What is your firm known for?'),
              el('p', { class: 'muted' }, 'You choose once. It shapes which files your firm is best at.'),
              ...firm.focusChoices.map((f) => {
                const b = el('button', { class: 'card choice', type: 'button' }, el('span', {}, el('b', {}, f.label), el('br', {}), el('span', { class: 'muted' }, f.pitch)));
                b.addEventListener('click', () => {
                  if (window.confirm(`Make your firm known for ${f.label.toLowerCase()}? You can't change it later.`)) firm.onChooseFocus(f.area);
                });
                return b;
              }),
            )
          : null,
        firm.hiring
          ? el(
              'div',
              { class: 'stack' },
              el('h3', { class: 'title__docket' }, 'Room for one more'),
              el('p', { class: 'muted' }, 'The file is closed and the firm can afford one more person. Whoever you hire stays, and helps on every file after this one.'),
              ...firm.hiring.staff.map((s) => {
                // Prep days add up (to a cap); a second chair or a reader of the room doesn't double.
                const same = s.perk && s.perk !== 'prep-day' && opts.mentor?.perk === s.perk ? ` Your junior, ${opts.mentor.name}, already does this for you.` : '';
                const b = el(
                  'button',
                  { class: 'card choice', type: 'button' },
                  el('span', {}, el('b', {}, s.name), ` · ${s.role.charAt(0).toUpperCase()}${s.role.slice(1)}`, el('br', {}), `“${firm.staffLine(s.lines[0] ?? '')}”`, el('br', {}), el('span', { class: 'muted' }, s.pitch + same)),
                );
                b.addEventListener('click', () => {
                  if (window.confirm(`Hire ${s.name}?`)) firm.onHire(firm.hiring!.slotId, s.id);
                });
                return b;
              }),
              (() => {
                const none = el('button', { class: 'btn btn--quiet', type: 'button' }, 'Nobody this time');
                none.addEventListener('click', () => {
                  if (window.confirm('Hire nobody this time? The chance may come again after your next file.')) firm.onHire(firm.hiring!.slotId, null);
                });
                return none;
              })(),
            )
          : null,
      )
    : null;

  // Packs: extra files that sit outside the stage reviews.
  const packs = opts.packs.map((p) =>
    el(
      'section',
      { class: 'stack' },
      el('h2', { class: 'title__docket' }, `Extra files: ${p.pack.title}`),
      el('p', { class: 'muted' }, p.open ? p.pack.description : `Opens at stage ${p.pack.opensAt}.`),
      ...p.cases.map((c, i) => {
        const b = el('button', { class: 'btn', type: 'button', disabled: !p.open }, `${i + 1}. ${c.title}`);
        b.addEventListener('click', () => opts.onPlay(c.id, saved?.caseId === c.id ? false : true));
        return b;
      }),
    ),
  );

  // A new career picks its path; it can switch until the first case starts.
  const pathPicker = opts.paths
    ? el(
        'section',
        { class: 'stack', 'aria-labelledby': 'path-h' },
        el('h2', { class: 'title__docket', id: 'path-h' }, 'Choose your path'),
        ...opts.paths.map((p) => {
          const on = p === opts.path;
          const b = el(
            'button',
            { class: `card choice${on ? ' choice--on' : ''}`, type: 'button', 'aria-pressed': on ? 'true' : 'false' },
            el('span', {}, el('b', {}, `${PATH_INFO[p].name}${on ? ' (chosen)' : ''}`), el('br', {}), PATH_INFO[p].role),
          );
          b.addEventListener('click', () => opts.onChoosePath(p));
          return b;
        }),
        el('p', { class: 'muted' }, 'You can switch until you start your first case. Both paths end with your own firm.'),
      )
    : null;

  const career = el('button', { class: 'btn btn--quiet', type: 'button' }, 'Your career: record and save code');
  career.addEventListener('click', opts.onCareer);
  const desk = el('button', { class: 'btn', type: 'button' }, 'Go to your desk (3D office)');
  desk.addEventListener('click', opts.onDesk);

  const back = el('button', { class: 'bar__back', type: 'button', 'aria-label': 'Back to the home screen' }, '‹');
  back.addEventListener('click', opts.onHome);

  root.replaceChildren(
    el(
      'div',
      { class: 'screen' },
      el('header', { class: 'bar' }, back, el('div', { class: 'bar__title' }, el('span', { class: 'bar__case' }, 'Your docket'), el('span', { class: 'bar__step' }, `${PATH_INFO[opts.path].name} · ${opts.stageTitle(opts.progress.stage)}`))),
      el(
        'main',
        { class: 'body docket' },
        opts.recordLine ? el('p', { class: 'title__record' }, `Your record: ${opts.recordLine}`) : null,
        el('div', { class: 'stack' }, resume, restart, desk),
        pathPicker,
        firmSection,
        mentorPicker,
        ...docket,
        ...packs,
        el('div', { class: 'stack' }, career),
        el('p', { class: 'title__extra' }, el('a', { href: '?proof=1' }, 'See the 3D courtroom test')),
      ),
    ),
  );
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
