// One case from intake to verdict: intake, investigation, pretrial and the
// trial as glass panels over the 3D office and courtroom (docs/MENUS.md),
// the result as its own page for now. With 3D off the same panels sit on a
// plain backdrop. The rules underneath (game/rules/caserun.ts) are the same.

import { announce } from './announce.ts';
import { debrief, isEmpty, type Debrief } from '../rules/debrief.ts';
import { ON_ITCH } from './on-itch.ts';
import { CaseRun } from '../rules/caserun.ts';
import { GROUND_HELP, GROUND_LABEL } from '../rules/stock.ts';
import { TUNING } from '../rules/tuning.ts';
import { outcomeScene, recordPoints, threshold, type Outcome } from '../rules/verdict.ts';
import type { DailyNote } from './daily.ts';
import { isCrown } from '../rules/appeal.ts';
import { attentionWord, leanWord } from '../rules/jury.ts';
import { pressChance, type Action, type Choice, type Trial, type TrialEvent } from '../rules/trial.ts';
import type { CaseFile, Ground, Lead, Memory } from '../rules/types.ts';
import { ask } from './dialog.ts';
import { gameMenuButton } from './game-menu.ts';
import { numbered } from './keys.ts';
import { adrift, arrive, el, fadeIn, keepFocus } from './dom.ts';
import { openFeedback } from './feedback.ts';
import { CourtStage, primeCourtOpening } from './court-stage.ts';
import { sfx, sting } from '../sound/engine.ts';
import { addToRecord, onRecord, updateRecord, type RecordEntry } from '../rules/career.ts';
import { TUNING as T } from '../rules/tuning.ts';
import { clearRun, keepQuick, loadQuick, loadRun, loadSlot, saveCareer, saveRun } from './save.ts';
import { voiceButton } from '../voice/player.ts';
import { budgetNow, budgetWords, helps, movedIn, patienceAt, plural, proofAt, signed, whyWords, type Moved } from './scores.ts';
import { boardAt, boardShown, isSeated, officeTalk, setScene, type Gap, type SceneRequest } from './scene.ts';
import { boardPlaces, pinsUp, stringsUp } from '../rules/board.ts';
import { hushOffice, primeOffice, sayInOffice } from './guest.ts';
import { visitorIn } from '../casting.ts';
import { settings } from '../settings.ts';
import { subtitles, type TalkLine, type TalkOptions } from './talk.ts';
import { accusedOf, roleOf, whosWho } from './roles.ts';
import type { CareerPath } from '../rules/career.ts';
import { SUPPORT_URL, takeWinLine, whySupport } from './support-lines.ts';
import { track } from './analytics.ts';

/** The way into a career from a case played outside one (`first`: the player has none yet). */
interface CareerDoor {
  label: string;
  first: boolean;
  go: () => void;
}

/** The verdict's record line in a quick case (one case from the start screen, outside any career). */
const QUICK_NOTE = 'Quick case: nothing goes on a record. Start your career to keep your verdicts.';
/** The same line in the case of the day (the start screen's daily case, outside any career). */
const DAILY_NOTE = 'Case of the day: it stays off your career record. The day’s first verdict counts for your streak and your daily rank.';

/** The case of the day, as the play screen needs it: the day's seed, and where a finished day's result goes. */
export interface DailyPlay {
  seed: string;
  finish(outcome: Outcome, points: number): DailyNote;
}

/**
 * Hands words to the phone's share sheet, or copies them where there isn't
 * one (a PC, or the game's frame on itch.io). Never throws.
 */
export async function shareWords(text: string): Promise<'shared' | 'copied' | 'failed'> {
  const nav = navigator as Navigator & { share?: (data: { text: string }) => Promise<void> };
  if (typeof nav.share === 'function') {
    try {
      await nav.share({ text });
      return 'shared';
    } catch (e) {
      // Closing the share sheet is a choice, not a failure.
      if ((e as { name?: string } | null)?.name === 'AbortError') return 'shared';
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}

/** How long new moves ignore a tap, in milliseconds. */
const MOVES_SETTLE = 350;

const KIND_LABEL: Record<Lead['kind'], string> = {
  interview: 'Interview',
  records: 'Records',
  scene: 'Scene visit',
  expert: 'Expert',
};

/** The pin a lead's scene puts up: waiting for the note to show, landing up close, or up. */
interface ScenePin {
  id: string;
  at: 'due' | 'close' | 'up';
}

/** One entry in a plain-words list: a name and what it means. */
const howItem = (name: string, text: string) => el('div', { class: 'how__item' }, el('dt', {}, name), el('dd', {}, text));

export class PlayScreen {
  private run: CaseRun;
  private root: HTMLElement;
  private onQuit: () => void;
  /** Themes or closing points ticked but not yet confirmed. */
  private picks = new Set<string>();
  /** The trial: the event in the subtitle box, the drawer open, and whether the verdict is still playing in court. */
  private shown: TrialEvent | null = null;
  /** Log entries the player has seen play (the scores on screen stand there),
   *  and where the event showing now started revealing (its changes since). */
  private revealed = 0;
  private freshFrom = 0;
  /** The line on screen came after a skip: its chips are everything skipped (playtest round 2, finding 22). */
  private skipped = false;
  private drawer: 'record' | 'board' | 'log' | null = null;
  private holdTrial = false;
  /** Set when this playthrough put the case on the career record. */
  private counted = false;
  /** Just put there: the result page stamps it, once. */
  private stamp = false;
  /** The 3D courtroom over the trial text (null outside the trial). */
  private stage: CourtStage | null = null;

  /** What the judge and rival remember, for a fresh start (a saved run keeps its own). */
  private memory: Memory | undefined;

  /** The career's chair and stage: which office the case's set uses. */
  /** The career around this case. `makeOrBreak`: the stage's last case, which decides the promotion (or the career's last scene). */
  private seat: { path: CareerPath; stage: number; firm?: string | null; staff?: string[]; makeOrBreak?: boolean; career?: CareerDoor };
  /** A quick case from the start screen: one case outside any career. Its place
   *  is kept on its own (`otr.quick`), nothing goes on a record, and a real
   *  career's case in progress is never touched. */
  private quick: boolean;
  /** The case of the day (game/ui/daily.ts): a quick case with the day's own
   *  seed, whose first finish goes in the day's log. Null in any other case. */
  private daily: DailyPlay | null;
  /** What the day's log said once this case was finished, for the verdict page. */
  private dailyNote: DailyNote | null = null;
  /** Counts the day's verdict as it stands; set once there is one (leaving with an appeal still open). */
  private endDay: (() => void) | null = null;
  /** Listening for the tab closing on the day's verdict (taken off again as the case is left). */
  private atClose: (() => void) | null = null;
  /** The case board: the tab showing and the lead picked to read. */
  private boardTab: 'leads' | 'notes' | 'file' = 'leads';
  private pickedLead: string | null = null;
  /** "Done investigating" was pressed with days and leads left: ask in the sheet first. */
  private confirmEnd = false;
  /** Leads the last one followed opened up: tagged "New" until opened (playtest round 1). */
  private freshLeads = new Set<string>();
  /** The 3D case board (cases with `investigation.board`): the pin picked to read. */
  private pickedPin: string | null = null;
  /** A scene playing over the board (a lead just followed, or a note read again). */
  private scene: { lines: string[]; inOffice?: boolean; pin?: ScenePin; note?: { text: string; disclosed?: string }; then: 'board' | 'pretrial' | 'stay'; at: number; label?: string } | null = null;
  /** Pretrial: the tab showing, the motion picked to read, and whether the offer's scene has played. */
  private pretrialTab: 'offer' | 'theory' | 'motion' = 'theory';
  private pickedMotion: string | null = null;
  private offerHeard = false;
  /** The intake scene's line showing, so a redraw keeps the place. */
  private intakeAt = 0;

  constructor(root: HTMLElement, c: CaseFile, onQuit: () => void, fresh = false, memory?: Memory, seat?: { path: CareerPath; stage: number; firm?: string | null; staff?: string[]; makeOrBreak?: boolean; career?: CareerDoor; quick?: boolean; daily?: DailyPlay }) {
    this.root = root;
    this.onQuit = onQuit;
    this.memory = memory;
    const { quick, daily, ...place } = seat ?? { path: c.path === 'crown' ? 'crown' : 'defence', stage: c.stage };
    this.seat = place;
    this.daily = daily ?? null;
    // The case of the day plays the way a quick case does: nothing on a record, its place kept apart.
    this.quick = quick === true || !!daily;
    const saved = fresh ? null : daily ? loadQuick('daily', c.id, daily.seed) : this.quick ? loadQuick('quick', c.id) : loadRun(this.seat.path, c.id);
    // The day's seed is the same for everyone, so the same moves get the same rolls.
    const seed = saved?.seed ?? daily?.seed ?? `${c.id}-${Date.now().toString(36)}`;
    this.run = new CaseRun(c, seed, saved?.state, memory);
    this.counted = saved?.counted ?? false;
    this.render();
  }

  /** The screen over the courtroom: the trial, or its result. */
  private get page(): HTMLElement | null {
    const trial = this.trialUi?.page;
    return trial?.isConnected ? trial : this.root.querySelector<HTMLElement>('.result-screen');
  }

  private get c(): CaseFile {
    return this.run.c;
  }

  /** What the case file calls the lawyer on the other side. */
  private otherSide(): string {
    if (this.c.kind === 'civil') return this.c.playerParty === 'defence' ? "Plaintiff's lawyer" : "Defendant's lawyer";
    return this.c.playerParty === 'defence' ? 'Crown' : 'Defence';
  }

  private save(): void {
    if (this.quick) {
      // Nothing to keep before the file is opened, or once the verdict page is up
      // (a reload while the judge still speaks comes back to the verdict).
      const { stage } = this.run.state;
      const none = stage === 'intake' || (stage === 'done' && !this.holdTrial);
      keepQuick(this.daily ? 'daily' : 'quick', none ? null : { caseId: this.c.id, seed: this.run.state.seed, state: this.run.state });
      return;
    }
    // A lost trial stays saved until it's appealed (or not), so the player can come back to it.
    // A finished practice run doesn't: its result is already settled, so nothing is left in progress.
    if (this.run.state.stage === 'done' && (!this.run.canAppeal() || !this.counted)) clearRun(this.seat.path);
    else saveRun(this.seat.path, { caseId: this.c.id, seed: this.run.state.seed, state: this.run.state, counted: this.counted });
  }

  private name(id: string): string {
    if (id === this.c.counsel.player) return 'You';
    return this.c.cast.find((m) => m.id === id)?.name ?? id;
  }

  private lineText(id: string): { speaker: string; text: string; who: string } {
    const l = this.c.lines.find((x) => x.id === id);
    return l ? { speaker: this.name(l.speaker), text: l.text, who: l.speaker } : { speaker: '', text: id, who: '' };
  }


  private button(label: string, onClick: () => unknown, cls = 'btn', extra: Record<string, string | boolean | undefined> = {}): HTMLButtonElement {
    const b = el('button', { class: cls, type: 'button', ...extra }, label);
    b.addEventListener('click', onClick);
    return b;
  }

  /** Draw the screen as the case now stands; the button just pressed keeps the keyboard. */
  render(): void {
    keepFocus(this.root, () => this.redraw());
    // The move just made is gone and its lines are playing: the keyboard goes to Next.
    if (adrift() && this.stage?.busy) this.root.querySelector<HTMLElement>('.say__next')?.focus({ preventScroll: true });
  }

  private redraw(): void {
    // The trial screen stays up while the verdict plays, until "See the verdict".
    const st = this.run.state;
    const inCourt = st.stage === 'trial' || (this.holdTrial && !!st.trial);
    // A trial's result keeps the courtroom behind it (held on the judge).
    const courtBehind = inCourt || (st.stage === 'done' && st.result?.via === 'trial' && !!st.trial);
    if (!courtBehind && this.stage) {
      this.stage.close();
      this.stage = null;
      this.trialUi = null;
    }
    if (!inCourt) this.trialUi = null;
    const stage = inCourt ? 'trial' : st.stage;
    if (stage !== 'done') this.resultPage = 0;
    // Everything before court sits on the set in the office, and so does a
    // result reached without a trial (a deal, a withdrawn charge).
    const onSet = stage === 'intake' || stage === 'investigation' || stage === 'pretrial' || !!this.scene || (stage === 'done' && !courtBehind);
    const shot = stage === 'intake' || stage === 'done' ? 'desk' : stage === 'pretrial' ? (this.scene?.then === 'pretrial' ? 'board' : 'laptop') : 'board';
    if (!onSet) setScene(null);
    // A new file opens on the desk.
    if (stage === 'intake' && !this.fileOpened) {
      this.fileOpened = true;
      sfx('shot.file.open', { delay: 0.3 });
    }
    if (this.scene) this.renderScene();
    else if (stage === 'intake') this.renderIntake();
    else if (stage === 'investigation') this.renderInvestigation();
    else if (stage === 'pretrial') this.renderPretrial();
    else if (stage === 'trial') this.renderTrial();
    else this.renderResult();
    numbered(this.root.querySelectorAll('button.lead-card, .pick-card'));
    arrive(this.root.firstElementChild, `case ${this.scene ? 'scene' : stage}`);
    // After the page is laid out: a pinned board is framed in the gap it leaves.
    if (onSet) this.showOffice(shot);
    this.save();
  }

  // ---- The 3D case board: what's pinned up (game/render/case-board.ts) -------------

  /** What's on the board now, for the set. Nothing for a case without one. */
  private pinned(): Pick<SceneRequest, 'board'> {
    const board = this.c.investigation.board;
    if (!board) return {};
    const s = this.run.state;
    const landing = this.scene?.pin;
    const pins = pinsUp(board, s.followed.filter((id) => !(landing?.at === 'due' && landing.id === id)));
    return {
      board: {
        caseId: this.c.id,
        pins,
        strings: stringsUp(board, pins),
        places: boardPlaces(this.c, this.run.prepDays),
        focus: !this.scene ? this.pickedPin : landing?.at === 'close' ? landing.id : null,
        gap: () => this.boardGap(),
        // The room can finish loading after the page is up: the Notes tab changes to match.
        onShown: () => {
          if (this.boardTab === 'notes' && !this.scene && s.stage === 'investigation') this.render();
        },
      },
    };
  }

  /** The part of the screen the board can fill: the page's gap, above the
   *  subtitles (on wide screens they sit across the bottom of it). */
  private boardGap(): Gap | null {
    const gap = this.root.querySelector('.set__window')?.getBoundingClientRect();
    if (!gap) return null;
    const say = this.root.querySelector('.say')?.getBoundingClientRect();
    return { left: gap.left, right: gap.right, top: gap.top, bottom: Math.min(gap.bottom, say ? say.top - 12 : Infinity) };
  }

  /** The office behind the page, on a shot, with the board as it stands. */
  private showOffice(shot: string): void {
    setScene({ room: 'office', shot, ...this.seat, tallFocus: 0.17, wideFocus: 0.32, visitor: this.visitorNow(), ...this.pinned() });
  }

  /** The scene's note is showing: pin up what the lead found, up close, then
   *  stand back while the string runs to what it connects with. Once a scene. */
  private pinUp(): void {
    const pin = this.scene?.pin;
    if (!pin || pin.at !== 'due') return;
    pin.at = 'close';
    if (!this.c.investigation.board) return;
    this.showOffice('board');
    if (boardShown()) sfx('shot.papers');
    window.setTimeout(() => {
      if (this.scene?.pin !== pin) return;
      pin.at = 'up';
      this.showOffice('board');
    }, 1600);
  }

  /** What a pin's strings say, one line each: "Tied to 911 call: ...". */
  private ties(id: string): HTMLElement | null {
    const board = this.c.investigation.board;
    if (!board) return null;
    const up = pinsUp(board, this.run.state.followed);
    const strings = stringsUp(board, up, id);
    if (!strings.length) return null;
    return el(
      'ul',
      { class: 'ties' },
      ...strings.map((s) => el('li', {}, el('b', {}, `Tied to ${up.find((p) => p.id === (s.from === id ? s.to : s.from))?.title}: `), s.why)),
    );
  }

  /** The gap the board shows through: tapping a note on it opens the note. */
  private boardWindow(): HTMLElement {
    const gap = el('div', { class: 'set__window', 'aria-hidden': 'true' });
    if (this.c.investigation.board) {
      gap.addEventListener('click', (e) => {
        const id = boardAt(e.clientX, e.clientY);
        // off the notes, or the same one again: back to the whole board
        this.pickPin(id === this.pickedPin ? null : id);
      });
    }
    return gap;
  }

  private pickPin(id: string | null): void {
    if (!id && !this.pickedPin) return;
    this.pickedPin = id;
    this.pickedLead = null;
    this.confirmEnd = false;
    if (id) this.boardTab = 'notes';
    this.render();
    // On a small screen the note can start below the row of pins.
    this.root.querySelector('.pins__note')?.scrollIntoView({ block: 'nearest' });
  }

  /** The Notes tab under a pinned board: a button per note, and the one picked in full. */
  private pinnedNotes(): HTMLElement {
    const board = this.c.investigation.board!;
    const s = this.run.state;
    const up = pinsUp(board, s.followed);
    const pin = up.find((p) => p.id === this.pickedPin);
    const lead = pin && this.c.investigation.leads.find((l) => l.id === pin.id);
    const lines = lead?.lines ?? [];
    return el(
      'div',
      { class: 'pins' },
      el(
        'div',
        { class: 'pins__row', role: 'group', 'aria-label': 'Pinned to the board' },
        ...up.map((p) => {
          const on = p === pin;
          return this.button(p.title, () => this.pickPin(on ? null : p.id), `pins__pin${on ? ' pins__pin--on' : ''}`, { 'aria-pressed': on ? 'true' : 'false' });
        }),
      ),
      pin
        ? el(
            'div',
            { class: 'pins__note', 'aria-live': 'polite' },
            el('p', {}, lead?.summary ?? pin.note ?? ''),
            this.ties(pin.id),
            lines.length
              ? this.button('Hear it again ›', () => {
                  this.scene = { lines, inOffice: this.isOfficeTalk(lines), then: 'board', at: 0 };
                  this.render();
                }, 'pins__more')
              : null,
          )
        : el('p', { class: 'board__intro' }, 'Tap a note to read it. Red string ties the ones that connect.'),
    );
  }

  // ---- Someone in the office -----------------------------------------------------

  /** The office scene on screen: its lines, the one showing, and who's in the chair. Null when nobody has come in. */
  private officeScene(): { ids: string[]; at: number; who: string } | null {
    const intake = !this.scene && this.run.state.stage === 'intake' && this.c.intake.inOffice;
    const ids = intake ? this.intakeIds() : this.scene?.inOffice ? this.scene.lines : null;
    const who = ids && visitorIn(this.c, ids);
    return ids && who ? { ids, at: intake ? this.intakeAt : this.scene!.at, who } : null;
  }

  /** Who the set should have in the visitor's chair, or on their way because their lead is picked. */
  private visitorNow(): SceneRequest['visitor'] {
    const now = this.officeScene();
    if (now) {
      primeOffice(this.c, now.ids);
      return { castId: now.who, show: true, onSeated: () => this.sayNow(true) };
    }
    const picked = !this.scene && this.run.state.stage === 'investigation' ? this.c.investigation.leads.find((l) => l.id === this.pickedLead) : undefined;
    const next = picked?.inOffice ? visitorIn(this.c, picked.lines ?? []) : null;
    if (!next) return null;
    primeOffice(this.c, picked!.lines ?? []);
    return { castId: next, show: false };
  }

  /** The line last said in the room, so drawing the screen again doesn't repeat it. */
  private said = '';

  /** The line showing, said in the room (once, unless `again`). False when nobody is there to say it (3D off, or still on their way). */
  private sayNow(again = false): boolean {
    const now = this.officeScene();
    if (!now || !isSeated(now.who)) return false;
    const key = `${now.ids[now.at]} ${settings.allLines}`;
    if (key === this.said && !again) return true;
    this.said = key;
    // read as a list, they just sit and wait
    if (settings.allLines) officeTalk(null);
    else void sayInOffice(this.c, now.ids, now.at, now.who, officeTalk);
    return true;
  }

  /** Nobody in the office says anything more. */
  private hush(): void {
    this.said = '';
    hushOffice();
  }

  /** What the subtitles need so the room follows them. */
  private spoken(onLine: (i: number) => void): Pick<TalkOptions, 'onLine' | 'onList' | 'replay'> {
    return {
      onLine: (i) => {
        onLine(i);
        this.sayNow();
      },
      onList: () => {
        this.hush();
        this.sayNow();
      },
      replay: () => this.sayNow(true),
    };
  }

  private intakeIds(): string[] {
    return [...this.run.intakeLines(), ...this.run.recallLines('intake')];
  }

  // ---- On the set: shared pieces -------------------------------------------------

  /** The case's steps, for the bar along the top. */
  private steps(now: number): HTMLElement {
    const names = this.c.court === 'appeal' ? ['File', 'Record', 'Factum', 'Hearing', 'Decision'] : ['Intake', 'Investigate', 'Pretrial', 'Trial', 'Verdict'];
    return el(
      'ol',
      { class: 'steps', 'aria-label': `Step ${now + 1} of ${names.length}: ${names[now]}` },
      ...names.map((n, i) => el('li', { class: i < now ? 'steps__done' : i === now ? 'steps__now' : '', 'aria-hidden': 'true' }, n)),
    );
  }

  /** The top bar on the set: back to the docket, the case, the step, and a pill. */
  private hud(step: string, pill: Node | string | null): HTMLElement {
    const back = el('button', { class: 'hud__back', type: 'button', 'aria-label': this.quick ? 'Back to the start' : 'Back to your docket' }, '‹');
    const leave = () => {
      this.stage?.close();
      this.stage = null;
      this.hush();
      this.closeDay();
      this.onQuit();
    };
    back.addEventListener('click', leave);
    const menu = gameMenuButton({
      where: () => [this.c.title, this.root.querySelector('.hud__sub')?.textContent || step].filter(Boolean).join(' · '),
      help: this.helpLines(),
      leave: { label: this.quick ? 'Back to the start' : 'Back to your docket', note: 'Your place is kept as you play.', go: leave },
      on3d: (on) => {
        if (!this.stage) return false;
        this.stage.setLive(on);
        this.drawSay();
        return true;
      },
      onOpen: (open) => this.stage?.pause(open),
    });
    return el(
      'header',
      { class: 'hud glass' },
      back,
      el('div', { class: 'hud__title' }, el('h1', { class: 'hud__name' }, this.c.title), el('span', { class: 'hud__sub' }, step)),
      pill ? el('span', { class: 'hud__pill' }, pill) : null,
      menu,
    );
  }

  /** How this part of the case is played, for the game menu. */
  private helpLines(): string[] {
    const { stage } = this.run.state;
    if (stage === 'investigation')
      return ['Pick a lead to read it, then follow it. Each costs prep days, and there are more leads than days.', 'What you learn is pinned to Notes. In court you can only use what you found.', 'When you have what you need, go to pretrial.'];
    if (stage === 'pretrial')
      return ['Pick the story you will tell: the one your notes back best.', 'You can bring one motion, or none. It works when your notes support it.', 'Then go to court.'];
    if (stage === 'trial' || this.holdTrial)
      return [this.goalWords(this.run.trial), 'Every move costs actions. What a witness says goes on the record, and a closing argument lands only if the record backs it.', 'A bad objection or an argument with nothing behind it costs patience.', 'Board explains the numbers; Log has every line so far.'];
    if (stage === 'done') return ['The result goes on your record. A lost trial can be appealed once.', 'What you missed shows the leads and arguments you left behind.'];
    return ['Hear the file out, then open the case board.', 'You investigate first, settle your approach at pretrial, then argue it in court.'];
  }

  /** A scene's lines for the subtitles. Each person's first line in the scene
   *  carries their role, shown under their name (player experience suggestion 4). */
  private talkLines(ids: string[] | undefined): TalkLine[] {
    const seen = new Set<string>();
    return (ids ?? []).map((id) => {
      const { speaker, text, who } = this.lineText(id);
      const first = !seen.has(who);
      seen.add(who);
      const role = first ? roleOf(this.c, who) : '';
      return { speaker, text, who, lineId: id, ...(role ? { role } : {}) };
    });
  }

  /** Prep days as diamonds, for the pill. */
  private daysPill(): HTMLElement {
    const s = this.run.state;
    const total = this.run.prepDays;
    return el(
      'span',
      { class: 'days-pill', 'aria-label': `${s.daysLeft} of ${total} prep days left` },
      el('span', { class: 'days-pill__dots', 'aria-hidden': 'true' }, ...Array.from({ length: total }, (_, i) => el('i', { class: i < s.daysLeft ? 'on' : '' }))),
      `${s.daysLeft} ${s.daysLeft === 1 ? 'day' : 'days'} left`,
    );
  }

  /** The case file's front page: the charge, the story, who's who. */
  private fileCard(full: boolean): HTMLElement {
    const c = this.c;
    return el(
      'section',
      { class: `casefile${full ? ' casefile--full' : ''}`, 'aria-label': 'Case file' },
      el('p', { class: 'kicker' }, 'Case file'),
      el('h2', { class: 'casefile__charge' }, c.intake.charge),
      el('p', { class: 'casefile__summary' }, c.intake.summary),
      el(
        'dl',
        { class: 'casefile__facts' },
        ...this.clientRows(),
        el('dt', {}, 'Judge'),
        el('dd', {}, this.name(c.judge.id)),
        el('dt', {}, this.otherSide()),
        el('dd', {}, this.name(c.counsel.opponent)),
        el('dt', {}, 'Prep'),
        el('dd', {}, `${this.run.prepDays} days · difficulty ${c.difficulty} of 5`),
      ),
    );
  }

  /** Whose file it is. The Crown has no client: its file names the accused, and
   *  whoever came in about it (from stage 3, the complainant or a family member). */
  private clientRows(): HTMLElement[] {
    const c = this.c;
    const row = (label: string, id: string, role = ''): HTMLElement[] => [el('dt', {}, label), el('dd', {}, this.name(id), role ? el('span', { class: 'casefile__role' }, role) : null)];
    if (c.kind !== 'criminal' || c.playerParty !== 'claim') return row('Client', c.intake.client);
    const accused = accusedOf(c);
    return [...row('Accused', accused), ...(accused === c.intake.client ? [] : row('Came in', c.intake.client, roleOf(c, c.intake.client)))];
  }

  /** Everyone the player has met before the trial: the file's people, and
   *  anyone who has spoken in the intake or in a lead followed. */
  private metSoFar(): string[] {
    const ids = [accusedOf(this.c), this.c.intake.client, this.c.judge.id, this.c.counsel.opponent];
    const heard = [...(this.c.intake.lines ?? []), ...this.run.state.notes.flatMap((n) => n.lines ?? [])];
    for (const id of heard) {
      const who = this.c.lines.find((l) => l.id === id)?.speaker;
      if (who) ids.push(who);
    }
    return ids;
  }

  // ---- Intake ----------------------------------------------------------------

  private renderIntake(): void {
    const lines = this.talkLines(this.intakeIds());
    const go = this.button('Open the case board ›', () => {
      this.intakeAt = 0;
      this.hush();
      this.run.begin();
      this.render();
    }, 'btn btn--primary say__done');
    const file = el('div', { class: 'glass set__panel play__file' }, this.fileCard(true));
    const page = el(
      'div',
      { class: 'screen screen--set play play--intake' },
      this.hud('Intake', null),
      this.steps(0),
      el('div', { class: 'set__window', 'aria-hidden': 'true' }),
      file,
      lines.length
        ? subtitles(lines, { playerId: this.c.counsel.player, done: go, start: this.intakeAt, ...this.spoken((i) => (this.intakeAt = i)) })
        : el('div', { class: 'say glass' }, go),
    );
    this.root.replaceChildren(page);
  }

  // ---- Investigation: the case board -------------------------------------------

  private renderInvestigation(): void {
    const s = this.run.state;
    const appeal = this.c.court === 'appeal';
    const leads = this.run.availableLeads();
    const tooDear = this.run.unaffordableLeads();
    if (this.pickedLead && !leads.some((l) => l.id === this.pickedLead)) this.pickedLead = null;

    // The count, then how many of those just opened up: "Leads 5 · 2 new", never
    // "Leads · new 5", which read as five new (playtest round 2, finding 33).
    const tab = (id: 'leads' | 'notes' | 'file', label: string, n?: number, fresh = 0) => {
      const on = this.boardTab === id;
      const b = el(
        'button',
        { class: `tabs__tab${on ? ' tabs__tab--on' : ''}`, type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false' },
        label,
        n !== undefined ? el('span', { class: 'tabs__n' }, String(n)) : null,
        fresh ? el('span', { class: 'tabs__new' }, `· ${fresh} new`) : null,
      );
      b.addEventListener('click', () => {
        this.boardTab = id;
        this.pickedLead = null;
        this.pickedPin = null;
        this.confirmEnd = false;
        this.render();
      });
      return b;
    };

    // Is this case's board up in 3D? Then the Notes tab is a slim row under it.
    const pinnedUp = boardShown() && !!this.c.investigation.board;
    let content: HTMLElement;
    if (this.boardTab === 'leads') {
      const cards = [
        // Leads just opened up come first.
        ...[...leads].sort((a, b) => Number(this.freshLeads.has(b.id)) - Number(this.freshLeads.has(a.id))).map((l) => {
          const on = this.pickedLead === l.id;
          const fresh = this.freshLeads.has(l.id);
          const b = el(
            'button',
            { class: `lead-card${on ? ' lead-card--on' : ''}${fresh ? ' lead-card--new' : ''}`, type: 'button', 'aria-pressed': on ? 'true' : 'false' },
            el('span', { class: 'lead-card__kind' }, fresh ? el('b', { class: 'lead-card__new' }, 'New') : null, `${KIND_LABEL[l.kind]} · ${l.days} ${l.days === 1 ? 'day' : 'days'}`),
            el('span', { class: 'lead-card__title' }, l.label),
            el('span', { class: 'lead-card__teaser' }, l.teaser),
          );
          b.addEventListener('click', () => {
            this.pickedLead = on ? null : l.id;
            this.confirmEnd = false;
            this.freshLeads.delete(l.id);
            this.render();
          });
          return b;
        }),
        ...tooDear.map((l) =>
          el(
            'div',
            { class: 'lead-card lead-card--dear' },
            el('span', { class: 'lead-card__kind' }, `${KIND_LABEL[l.kind]} · ${l.days} days`),
            el('span', { class: 'lead-card__title' }, l.label),
            el('span', { class: 'lead-card__teaser' }, 'Not enough time left.'),
          ),
        ),
      ];
      content = cards.length ? el('div', { class: 'lead-grid' }, ...cards) : el('p', { class: 'board__empty' }, 'Nothing left you can chase in time.');
    } else if (this.boardTab === 'notes' && pinnedUp) {
      content = this.pinnedNotes();
    } else if (this.boardTab === 'notes') {
      content = s.notes.length
        ? el(
            'div',
            { class: 'note-list' },
            ...s.notes
              .map((n, i) => ({ n, lead: s.followed[i]! }))
              .reverse()
              .map(({ n, lead }) => {
                const b = el(
                  'button',
                  { class: 'note-card', type: 'button', disabled: !n.lines?.length },
                  el('span', { class: 'note-card__text' }, n.text),
                  n.disclosed ? el('span', { class: 'note-card__disclosed' }, el('b', {}, 'Disclosed to the defence: '), n.disclosed) : null,
                  n.lines?.length ? el('span', { class: 'note-card__more' }, 'Hear it again ›') : null,
                );
                b.addEventListener('click', () => {
                  this.scene = { lines: n.lines ?? [], inOffice: this.isOfficeTalk(n.lines), then: 'board', at: 0 };
                  this.render();
                });
                const ties = this.ties(lead);
                return ties ? el('div', { class: 'note-tied' }, b, ties) : b;
              }),
          )
        : el('p', { class: 'board__empty' }, 'No notes yet. Follow a lead and what you learn is pinned here.');
    } else {
      content = el('div', { class: 'note-list' }, this.fileCard(true), whosWho(this.c, this.metSoFar(), (id) => this.name(id)) ?? '');
    }

    const intro = appeal
      ? 'Read the trial record and chase what it missed. Every lead costs prep days, and there are more leads than days.'
      : this.c.playerParty === 'claim' && this.c.kind === 'criminal'
        ? 'Every lead costs prep days. The Crown must disclose what it finds: anything that could help the defence goes to them too.'
        : 'Every lead costs prep days. There are more leads than days.';

    const board = el(
      'section',
      { class: 'glass set__panel board-panel', 'aria-label': appeal ? 'The record' : 'Case board' },
      el('div', { class: 'tabs', role: 'tablist' }, tab('leads', 'Leads', leads.length, leads.filter((l) => this.freshLeads.has(l.id)).length), tab('notes', 'Notes', pinnedUp ? pinsUp(this.c.investigation.board!, s.followed).length : s.notes.length), tab('file', 'File')),
      pinnedUp && this.boardTab === 'notes' ? null : el('p', { class: 'board__intro' }, intro),
      el('div', { class: 'board__content' }, content),
    );

    // Under the board: the lead picked, ready to follow, or the way on.
    const picked = leads.find((l) => l.id === this.pickedLead);
    const sheet = picked
      ? el(
          'section',
          { class: 'glass sheet', 'aria-live': 'polite' },
          el('p', { class: 'kicker' }, `${KIND_LABEL[picked.kind]} · ${picked.days} ${picked.days === 1 ? 'day' : 'days'}`),
          el('h2', { class: 'sheet__title' }, picked.label),
          el('p', { class: 'sheet__text' }, picked.teaser),
          el(
            'div',
            { class: 'sheet__row' },
            this.button('Follow this lead', () => {
              const before = new Set(this.run.availableLeads().map((l) => l.id));
              const lead = this.run.follow(picked.id);
              // What this lead opened up gets a "New" tag on the board.
              this.freshLeads = new Set([...this.run.availableLeads(), ...this.run.unaffordableLeads()].map((l) => l.id).filter((id) => !before.has(id)));
              this.pickedLead = this.pickedPin = null;
              this.boardTab = 'leads';
              const note = s.notes[s.notes.length - 1];
              this.scene = {
                lines: lead.lines ?? [],
                pin: { id: picked.id, at: 'due' },
                inOffice: !!lead.inOffice,
                note: note ? { text: note.text, ...(note.disclosed ? { disclosed: note.disclosed } : {}) } : { text: lead.summary },
                then: this.run.state.stage === 'investigation' ? 'board' : 'pretrial',
                at: 0,
              };
              this.render();
            }, 'btn btn--primary'),
            this.button('Not now', () => {
              this.pickedLead = null;
              this.render();
            }, 'btn btn--quiet'),
          ),
        )
      : this.confirmEnd && s.daysLeft > 0 && leads.length
        ? // Days left and leads to chase: check before they're given up (playtest
          // round 1), in the game's own sheet rather than the browser's pop-up.
          el(
            'section',
            { class: 'glass sheet', role: 'alertdialog', 'aria-live': 'polite', 'aria-labelledby': 'end-investigation-title' },
            el('p', { class: 'kicker' }, `${s.daysLeft} prep ${s.daysLeft === 1 ? 'day' : 'days'} left`),
            el('h2', { class: 'sheet__title', id: 'end-investigation-title' }, appeal ? 'Write the factum now?' : 'Go to pretrial now?'),
            el('p', { class: 'sheet__text' }, `You still have ${plural(leads.length, 'lead', 'leads')} you could follow. Unused days are lost.`),
            el(
              'div',
              { class: 'sheet__row' },
              this.button(appeal ? 'Write the factum' : 'Go to pretrial', () => {
                this.confirmEnd = false;
                this.run.endInvestigation();
                this.render();
              }, 'btn btn--primary'),
              this.button(appeal ? 'Keep reading' : 'Keep investigating', () => {
                this.confirmEnd = false;
                this.render();
              }, 'btn btn--quiet'),
            ),
          )
        : el(
            'div',
            { class: 'sheet sheet--bare' },
            this.button(appeal ? 'Done reading: write the factum ›' : 'Done investigating: go to pretrial ›', () => {
              if (s.daysLeft > 0 && leads.length) {
                this.confirmEnd = true;
                this.render();
                return;
              }
              this.run.endInvestigation();
              this.render();
            }, 'btn btn--set'),
          );

    const page = el(
      'div',
      { class: 'screen screen--set play play--board' },
      this.hud(appeal ? 'The record' : 'Investigation', this.daysPill()),
      this.steps(1),
      this.boardWindow(),
      board,
      sheet,
    );
    this.root.replaceChildren(page);
  }

  /** These are the lines of a lead that brought someone into the office. */
  private isOfficeTalk(lines: string[] | undefined): boolean {
    return !!lines?.length && this.c.investigation.leads.some((l) => l.inOffice && l.lines?.[0] === lines[0]);
  }

  /** A lead's scene (or a note heard again), then what was learned, over the board. */
  private renderScene(): void {
    const sc = this.scene!;
    const appeal = this.c.court === 'appeal';
    const done = () => {
      if (sc.inOffice) this.hush();
      this.scene = null;
      this.render();
    };
    // Someone who came in has their say in the chair; then the camera goes to
    // the board for what you learned. (Other scenes play over the board.)
    const pinNext = !!sc.inOffice && !!sc.note;
    const label = sc.label ?? (sc.then === 'pretrial' ? (appeal ? 'Write the factum ›' : 'Go to pretrial ›') : 'Back to the board');
    const inPretrial = this.run.state.stage === 'pretrial' && sc.then === 'stay';
    const finish = pinNext
      ? this.button('Pin it to the board ›', () => {
          this.hush();
          this.scene = { ...sc, lines: [], inOffice: false, at: 0 };
          this.render();
        }, 'btn btn--primary say__done')
      : this.button(label, done, 'btn btn--primary say__done');
    const learned = sc.note && !pinNext
      ? el(
          'section',
          { class: 'glass set__panel learned', 'aria-live': 'polite' },
          el('p', { class: 'kicker' }, 'Pinned to your notes'),
          el('p', { class: 'learned__text' }, sc.note.text),
          sc.note.disclosed ? el('p', { class: 'learned__disclosed' }, el('b', {}, 'Disclosed to the defence: '), sc.note.disclosed) : null,
          sc.pin ? this.ties(sc.pin.id) : null,
          sc.then === 'pretrial' ? el('p', { class: 'learned__end' }, this.run.state.daysLeft <= 0 ? 'That was your last prep day.' : 'Nothing else you can chase in time.') : null,
        )
      : null;
    const lines = this.talkLines(sc.lines);
    // The note shows once the scene is over (or at once when there's no scene).
    if (learned && lines.length > 1 && sc.at < lines.length - 1) learned.hidden = true;
    const talk = lines.length
      ? subtitles(lines, {
          playerId: this.c.counsel.player,
          done: finish,
          start: sc.at,
          ...this.spoken((i) => {
            sc.at = i;
            if (!learned || i < lines.length - 1) return;
            learned.hidden = false;
            this.pinUp();
          }),
        })
      : el('div', { class: 'say glass' }, finish);
    const page = el(
      'div',
      { class: 'screen screen--set play play--board' },
      inPretrial ? this.hud(appeal ? 'The factum' : 'Pretrial', null) : this.hud(appeal ? 'The record' : 'Investigation', this.daysPill()),
      this.steps(inPretrial ? 2 : 1),
      el('div', { class: 'set__window', 'aria-hidden': 'true' }),
      learned,
      talk,
    );
    this.root.replaceChildren(page);
    // No lines left to wait for: the note is showing, so its pin goes up.
    if (learned && !learned.hidden) this.pinUp();
  }

  // ---- Pretrial: the offer, your theory, one motion ----------------------------------

  private renderPretrial(): void {
    const s = this.run.state;
    const c = this.c;
    // The court's first lines, fetched now so the trial opens on time.
    primeCourtOpening(c, () => this.run.state.stage === 'pretrial' && this.root.isConnected);
    const appeal = c.court === 'appeal';
    const offer = c.offer;
    const offerOpen = !!offer && s.offer === 'open';
    // An offer on the table is read out first, like a call to your desk.
    if (offerOpen && !this.offerHeard && offer.lines?.length) {
      this.offerHeard = true;
      this.pretrialTab = 'offer';
      this.scene = { lines: offer.lines, then: 'stay', at: 0, label: 'Read the offer ›' };
      this.render();
      return;
    }
    if (this.pretrialTab === 'offer' && !offerOpen) this.pretrialTab = 'theory';
    if (offerOpen && !this.offerHeard) {
      this.offerHeard = true;
      this.pretrialTab = 'offer';
    }
    const ready = !!s.theory && s.motionRuled && s.offer !== 'open';

    const tab = (id: 'offer' | 'theory' | 'motion', label: string, done: boolean) => {
      const on = this.pretrialTab === id;
      const b = el(
        'button',
        { class: `tabs__tab${on ? ' tabs__tab--on' : ''}`, type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false' },
        label,
        el('span', { class: `tabs__mark${done ? ' tabs__mark--done' : ''}`, 'aria-label': done ? 'done' : 'to do' }, done ? '✓' : '•'),
      );
      b.addEventListener('click', () => {
        this.pretrialTab = id;
        this.pickedMotion = null;
        this.render();
      });
      return b;
    };

    let content: HTMLElement;
    let sheet: HTMLElement | null = null;
    if (this.pretrialTab === 'offer' && offer) {
      content = el(
        'div',
        { class: 'note-list' },
        el(
          'div',
          { class: 'offer-card' },
          el('p', { class: 'kicker' }, c.kind === 'civil' ? 'The other side offers to settle' : c.playerParty === 'defence' ? 'The Crown makes an offer' : 'The defence offers a plea'),
          el('h2', { class: 'offer-card__title' }, offer.label),
          el('p', { class: 'offer-card__terms' }, offer.terms),
          el('p', { class: 'offer-card__note' }, `Taking it counts as a partial result: ${recordPoints(c.difficulty, 'partial')} record points, against ${recordPoints(c.difficulty, 'win')} for a win at trial or 0 for a loss.`),
          // The make-or-break, said where it matters (Kelbo's choice, playtest round 2, finding 26).
          this.makeOrBreakNote('A deal is not a win'),
          offer.lines?.length
            ? this.button('Hear it again', () => {
                this.scene = { lines: offer.lines ?? [], then: 'stay', at: 0, label: 'Back to the offer' };
                this.render();
              }, 'folder__link offer-card__again')
            : null,
        ),
      );
      sheet = el(
        'div',
        { class: 'glass sheet' },
        el(
          'div',
          { class: 'sheet__row' },
          this.button('Take the deal', async () => {
            if (!(await ask({ title: 'Take the deal?', text: `${offer.label}. The case ends here as a partial result.${this.seat.makeOrBreak && this.firstPlay() ? ' This is your make-or-break case: only a win earns the promotion.' : ''}`, yes: 'Take the deal', no: 'Not yet' }))) return;
            this.run.acceptOffer();
            this.render();
          }, 'btn btn--primary'),
          this.button('Turn it down', () => {
            this.run.declineOffer();
            this.pretrialTab = 'theory';
            this.render();
          }, 'btn btn--set'),
        ),
      );
    } else if (this.pretrialTab === 'theory') {
      content = el(
        'div',
        { class: 'note-list', role: 'radiogroup', 'aria-label': appeal ? 'Your lead argument' : 'Theory of the case' },
        appeal ? null : el('p', { class: 'board__intro' }, 'The story you tell in court. It sets your opening themes, so pick the one your notes back best.'),
        ...this.run.availableTheories().map((t) => {
          const on = s.theory === t.id;
          const b = el(
            'button',
            { class: `pick-card${on ? ' pick-card--on' : ''}`, type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false' },
            el('span', { class: 'pick-card__dot', 'aria-hidden': 'true' }),
            el('span', { class: 'pick-card__body' }, el('span', { class: 'pick-card__title' }, t.label), el('span', { class: 'pick-card__text' }, t.summary)),
          );
          b.addEventListener('click', () => {
            this.run.chooseTheory(t.id);
            this.render();
          });
          return b;
        }),
      );
    } else {
      // One motion (on appeal, one application).
      if (s.motionRuled) {
        const m = c.motions.find((x) => x.id === s.motion);
        const lines = this.motionLines();
        content = el(
          'div',
          { class: 'note-list' },
          el(
            'div',
            { class: 'offer-card' },
            el('p', { class: 'kicker' }, appeal ? 'Your application' : 'Your motion'),
            el('h2', { class: 'offer-card__title' }, m ? m.label : appeal ? 'No application brought' : 'No motion brought'),
            m ? el('p', { class: `ruling ruling--${s.granted.includes(m.id) ? 'granted' : 'denied'}` }, s.granted.includes(m.id) ? 'Granted' : 'Denied') : null,
            lines?.length
              ? this.button('Hear the ruling again', () => {
                  this.scene = { lines, then: 'stay', at: 0, label: 'Back to pretrial' };
                  this.render();
                }, 'folder__link offer-card__again')
              : null,
          ),
        );
      } else {
        const motions = this.run.motions();
        if (this.pickedMotion && !motions.some((m) => m.id === this.pickedMotion)) this.pickedMotion = null;
        content = el(
          'div',
          { class: 'note-list' },
          el('p', { class: 'board__intro' }, appeal ? 'You can bring one application before the hearing, or none.' : 'You can bring one motion before trial, or none. The judge rules on it at once.'),
          ...motions.map((m) => {
            const on = this.pickedMotion === m.id;
            const b = el(
              'button',
              { class: `lead-card${on ? ' lead-card--on' : ''}`, type: 'button', 'aria-pressed': on ? 'true' : 'false' },
              el('span', { class: 'lead-card__title' }, m.label),
              el('span', { class: 'lead-card__teaser' }, this.motionText(m)),
            );
            b.addEventListener('click', () => {
              this.pickedMotion = on ? null : m.id;
              this.render();
            });
            return b;
          }),
        );
        const picked = motions.find((m) => m.id === this.pickedMotion);
        sheet = picked
          ? el(
              'section',
              { class: 'glass sheet', 'aria-live': 'polite' },
              el('p', { class: 'kicker' }, appeal ? 'Application' : 'Motion'),
              el('h2', { class: 'sheet__title' }, picked.label),
              el('p', { class: 'sheet__text' }, this.motionText(picked)),
              el(
                'div',
                { class: 'sheet__row' },
                this.button(appeal ? 'Bring this application' : 'Bring this motion', () => {
                  this.run.bringMotion(picked.id);
                  this.pickedMotion = null;
                  const lines = this.motionLines();
                  if (lines?.length) this.scene = { lines, then: 'stay', at: 0, label: 'Back to pretrial' };
                  this.render();
                }, 'btn btn--primary'),
                this.button('Not now', () => {
                  this.pickedMotion = null;
                  this.render();
                }, 'btn btn--quiet'),
              ),
            )
          : el(
              'div',
              { class: 'sheet sheet--bare' },
              this.button(appeal ? 'No application' : 'No motion', () => {
                this.run.bringMotion(null);
                this.render();
              }, 'btn btn--set'),
            );
      }
    }

    // The way to court, once everything's settled; until then, what's left.
    if (!sheet) {
      const left: { tab: 'offer' | 'theory' | 'motion'; words: string }[] = [];
      if (s.offer === 'open') left.push({ tab: 'offer', words: 'answer the offer' });
      if (!s.theory) left.push({ tab: 'theory', words: appeal ? 'pick a lead argument' : 'pick a theory' });
      if (!s.motionRuled) left.push({ tab: 'motion', words: appeal ? 'decide on an application' : 'decide on a motion' });
      const missing = left.map((x) => x.words);
      // This tab is settled: the big button leads to the next one still open.
      const nextUp = left.some((x) => x.tab === this.pretrialTab) ? undefined : left[0];
      const go = nextUp ? this.button(`${nextUp.words[0]!.toUpperCase()}${nextUp.words.slice(1)} ›`, () => {
        this.pretrialTab = nextUp.tab;
        this.render();
      }, 'btn btn--primary') : this.button(appeal ? 'Go to the Court of Appeal ›' : 'Go to court ›', () => {
        if (!ready) return;
        // Through the courtroom doors.
        sfx('shot.door.open');
        this.run.startTrial();
        this.trialUi = null;
        this.render();
      }, 'btn btn--primary', { disabled: !ready });
      // Withdrawing pays a partial result only when it's fair: the file looked
      // into, and still short of the proof (Kelbo's choice, playtest round 2, finding 27).
      const withdraw = this.run.canWithdraw()
        ? this.button('Withdraw the charge instead', async () => {
            const partial = recordPoints(this.c.difficulty, 'partial');
            const quarter = recordPoints(this.c.difficulty, 'withdrawnProvable');
            const mob = this.seat.makeOrBreak && this.firstPlay() ? ' This is your make-or-break case: only a win earns the promotion.' : '';
            if (!(await ask({ title: 'Withdraw the charge?', text: `The case ends here. If the file you built truly can't prove it, that's a partial result: ${partial} record points. Dropping a charge you could have proved, or one you never looked into, earns ${quarter}.${mob}`, yes: 'Withdraw it', no: 'Keep the charge' }))) return;
            this.run.withdraw();
            this.render();
          }, 'folder__link sheet__withdraw')
        : null;
      sheet = el('div', { class: 'glass sheet' }, missing.length ? el('p', { class: 'sheet__text' }, `Before court: ${missing.join(', ')}.`) : null, go, withdraw);
    }

    const panel = el(
      'section',
      { class: 'glass set__panel board-panel', 'aria-label': appeal ? 'The factum' : 'Pretrial' },
      el(
        'div',
        { class: 'tabs', role: 'tablist' },
        offerOpen ? tab('offer', 'Offer', false) : null,
        tab('theory', appeal ? 'Argument' : 'Theory', !!s.theory),
        tab('motion', appeal ? 'Application' : 'Motion', s.motionRuled),
      ),
      el('div', { class: 'board__content' }, content),
    );
    const page = el(
      'div',
      { class: 'screen screen--set play play--board' },
      this.hud(appeal ? 'The factum' : 'Pretrial', null),
      this.steps(2),
      el('div', { class: 'set__window', 'aria-hidden': 'true' }),
      panel,
      sheet,
    );
    this.root.replaceChildren(page);
  }

  /**
   * A motion's argument, once the player has found what backs it. Before
   * that, the argument would give away facts they haven't found (playtest
   * round 1: "shown one young man, cuffed" before talking to Reyes), so it
   * only says that nothing in their notes backs it yet.
   */
  private motionText(m: CaseFile['motions'][number]): string {
    if (this.run.backed(m)) return m.argument;
    return this.c.court === 'appeal'
      ? 'Nothing in your notes backs this yet. You can still bring it, but the court will want more than you have.'
      : 'Nothing in your notes backs this yet. You can still bring it, but the judge will want proof you haven\'t found.';
  }

  private motionLines(): string[] | undefined {
    const s = this.run.state;
    const m = this.c.motions.find((x) => x.id === s.motion);
    if (!m) return undefined;
    return s.granted.includes(m.id) ? m.grantedLines : m.deniedLines;
  }

  /** True when this playthrough would go on the record (the case isn't on it yet). */
  private firstPlay(): boolean {
    if (this.quick) return false;
    return !onRecord(loadSlot(this.seat.path), this.c.id);
  }

  /** A line saying this is the make-or-break case, for the offer and the pretrial sheet. */
  private makeOrBreakNote(lead: string): HTMLElement | null {
    if (!this.seat.makeOrBreak || !this.firstPlay()) return null;
    const final = this.seat.stage >= 4;
    return el(
      'p',
      { class: 'offer-card__note offer-card__note--stakes' },
      el('b', {}, 'Make-or-break. '),
      final ? `${lead}: only a win gives your career the ending it deserves.` : `${lead}: only a win here earns your promotion. Anything less means two second-chance files first.`,
    );
  }

  // ---- Trial -----------------------------------------------------------------------
  //
  // On the set: the courtroom fills the screen behind glass panels. A slim
  // strip of the issues along the top, with Record, Board and Log drawers;
  // a subtitle box that plays each line as the room does (game/ui/court-stage.ts);
  // and the player's moves as up to a handful of buttons, shown once the
  // lines have played.

  /** The trial's panels, kept between moves so only their contents change. */
  private trialUi: {
    page: HTMLElement;
    sub: HTMLElement;
    pill: HTMLElement;
    strip: HTMLElement;
    tools: HTMLElement;
    say: HTMLElement;
    moves: HTMLElement;
    drawer: HTMLElement;
  } | null = null;

  private renderTrial(): void {
    const t = this.run.trial;
    if (!this.trialUi || !this.trialUi.page.isConnected) this.buildTrial(t);
    const ui = this.trialUi!;
    ui.sub.textContent = this.trialStep(t);
    this.drawScores(t);
    this.drawTools(ui.tools, t);
    this.stage?.follow(t);
    this.drawMoves(t);
    if (this.drawer) this.drawDrawer(t);
  }

  private buildTrial(t: Trial): void {
    const stage = this.courtStage();
    // A new trial plays from its first line; one picked up again starts
    // from its last line (the rest is in the log).
    const log = t.state.log;
    const started = log.some((e) => e.kind === 'line' && e.speaker === this.c.counsel.player);
    let from = 0;
    if (started) for (let i = log.length - 1; i >= 0; i--) if (log[i]?.kind === 'line') { from = i; break; }
    stage.begin(t, from);
    this.revealed = from;
    this.freshFrom = from;
    this.shown = null;
    this.drawer = null;
    const hud = this.hud('', '');
    const ui = {
      page: el('div', { class: 'screen screen--set trial' }),
      sub: hud.querySelector('.hud__sub') as HTMLElement,
      pill: (hud.querySelector('.hud__pill') ?? hud.insertBefore(el('span', { class: 'hud__pill' }), hud.querySelector('.hud__menu'))) as HTMLElement,
      strip: el('section', { class: 'strip glass', 'aria-label': t.panel ? 'Grounds of appeal' : 'Issues' }),
      tools: el('div', { class: 'trial__tools' }),
      say: el('section', { class: 'say say--live glass', 'aria-label': 'In court' }),
      moves: el('section', { class: 'moves glass', 'aria-label': 'Your move' }),
      drawer: el('section', { class: 'drawer glass', hidden: '' }),
    };
    ui.page.append(stage.el, hud, el('div', { class: 'trial__top' }, ui.strip, ui.tools), el('div', { class: 'set__window', 'aria-hidden': 'true' }), ui.say, ui.moves, ui.drawer);
    // Escape closes a drawer.
    ui.page.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape' || !this.drawer) return;
      ev.preventDefault(); // or it would open the game menu too (keys.ts)
      this.openDrawer(null);
    });
    // Tapping quickly through the talk must not play the move that lands under the finger.
    // (`detail` is 0 for a keyboard press, which has its own focus.)
    ui.moves.addEventListener(
      'click',
      (ev) => {
        if (ev.detail > 0 && performance.now() - this.movesAt < MOVES_SETTLE) ev.stopPropagation();
      },
      true,
    );
    this.trialUi = ui;
    this.root.replaceChildren(ui.page);
    new ResizeObserver(() => this.fitMoves()).observe(ui.page);
    this.drawSay();
  }

  private courtStage(): CourtStage {
    this.stage?.close();
    this.stage = new CourtStage(this.c, {
      onShow: (e, upTo, skipped) => {
        this.shown = e;
        this.skipped = !!skipped;
        this.freshFrom = this.revealed;
        this.revealed = upTo;
        this.drawScores(this.run.trial);
        this.drawSay();
      },
      onIdle: () => {
        // Anything left after the last line (rare) shows with it.
        const t = this.run.trial;
        if (this.revealed < t.state.log.length) {
          this.revealed = t.state.log.length;
          this.drawScores(t);
        }
        this.drawSay();
        this.drawMoves(t);
      },
      // On a phone the panels cover the top and bottom: aim the speaker at the gap between them.
      lift: () => gapLift(this.trialUi?.page, 0.5),
      gap: () => trialGap(this.page),
    });
    return this.stage;
  }

  /** Under the case name: where the trial is (the last phase, and who's on the stand). */
  private trialStep(t: Trial): string {
    const phase = [...t.state.log].reverse().find((e) => e.kind === 'phase')?.text ?? (t.panel ? 'Hearing' : 'Trial');
    const stand = t.state.stand ? this.name(t.state.stand) : '';
    if (t.prompt === 'direct' || t.prompt === 'objection') return stand ? `${phase} · ${stand} on the stand` : phase;
    if (t.prompt === 'cross') return stand ? `Cross-examination · ${stand}` : phase;
    return phase;
  }

  /** What moved while the event on screen played (its proof and the player's patience). */
  private fresh(t: Trial): Moved {
    return movedIn(t, this.freshFrom, this.revealed);
  }

  /** The issue strip and the patience pill, as they stood at the line that's showing. */
  private drawScores(t: Trial): void {
    const ui = this.trialUi;
    if (!ui) return;
    const moved = this.fresh(t);
    const patience = Math.round(patienceAt(t, t.player, this.revealed));
    const change = moved.patience.reduce((sum, m) => sum + m.delta, 0);
    const who = t.panel ? "The bench's" : "The judge's";
    ui.pill.replaceChildren(
      `Patience ${patience}`,
      change ? el('span', { class: `delta ${change > 0 ? 'delta--good' : 'delta--bad'}`, 'aria-hidden': 'true' }, signed(change)) : '',
    );
    ui.pill.setAttribute('aria-label', `${who} patience with you: ${patience}${change ? ` (${signed(change)})` : ''}`);
    this.drawStrip(ui.strip, t, proofAt(t, this.revealed), moved);
  }

  /** The issues as a slim strip: name, how far it's proved, the line it must reach, and what just moved it. */
  private drawStrip(node: HTMLElement, t: Trial, proof: Record<string, number>, moved: Moved): void {
    const bar = threshold(this.c);
    const appeal = !!t.panel;
    // Through the openings only (the first part of the trial), so the strip
    // is slim again once the evidence starts.
    const opening = t.state.log.slice(0, this.revealed).filter((x) => x.kind === 'phase').length <= 1;
    node.replaceChildren(
      ...this.c.issues.map((i) => {
        const p = proof[i.id] ?? 0;
        const proved = p >= bar;
        const good = helps(t, proved ? 1 : -1);
        const shown = Math.floor(p);
        const long = appeal ? (proved ? 'made out' : 'not made out') : proved ? 'proved' : 'reasonable doubt';
        const d = moved.proof[i.id];
        // The change shows beside the number while the line that caused it plays.
        const delta = d ? el('span', { class: `delta ${helps(t, d) ? 'delta--good' : 'delta--bad'}`, 'aria-hidden': 'true' }, signed(d)) : '';
        // Name, meter, number, change: one row each on a phone, a small card
        // each on a PC (style.css, "the issue strip"). The change has its own
        // slot, so it never sits on top of a name or a number.
        return el(
          'div',
          { class: `strip__item issue${proved ? ' issue--proved' : ' issue--doubt'}${d ? ' strip__item--moved' : ''}` },
          el('span', { class: 'strip__name', title: i.name }, i.name),
          el(
            'span',
            { class: 'meter meter--strip', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(shown), 'aria-label': `${i.name}: ${shown} of the ${bar} needed, ${long}` },
            el('span', { class: 'meter__fill', style: `width:${p}%` }),
            el('span', { class: 'meter__bar', style: `left:${bar}%` }),
          ),
          // The tick means "going your way": proved for the side that must prove it, short of the line for the side that answers.
          el('span', { class: `strip__val${good ? ' strip__val--good' : ''}` }, good ? `${shown} ✓` : String(shown)),
          el('span', { class: 'strip__delta' }, delta),
          // While the trial opens, each issue's plain question sits under it
          // (player experience suggestion 4); later it lives in the Board drawer.
          opening && i.question ? el('span', { class: 'strip__q' }, i.question) : '',
        );
      }),
    );
  }

  private drawTools(node: HTMLElement, t: Trial): void {
    const tool = (id: 'record' | 'board' | 'log', label: string) => {
      const b = el('button', { class: `tool glass${this.drawer === id ? ' tool--on' : ''}`, type: 'button', 'aria-expanded': this.drawer === id ? 'true' : 'false', 'data-hotkey': id[0] }, label);
      b.addEventListener('click', () => this.openDrawer(this.drawer === id ? null : id));
      return b;
    };
    // "On the record", not "Record": record points are something else (playtest round 1).
    const rec = tool('record', `On the record ${t.state.record.length}`);
    rec.setAttribute('aria-label', `On the record: ${plural(t.state.record.length, 'item', 'items')}`);
    node.replaceChildren(rec, tool('board', 'Board'), tool('log', 'Log'));
  }

  private openDrawer(which: 'record' | 'board' | 'log' | null): void {
    const t = this.run.trial;
    const back = this.drawer;
    this.drawer = which;
    if (this.trialUi) this.drawTools(this.trialUi.tools, t);
    this.drawDrawer(t);
    // Focus follows: into the drawer when it opens, back to its button when it closes.
    if (which) (this.trialUi?.drawer.querySelector('.drawer__close') as HTMLElement | null)?.focus();
    else if (back) (this.trialUi?.tools.children[['record', 'board', 'log'].indexOf(back)] as HTMLElement | undefined)?.focus();
  }

  /** The drawer: what's on the record, the full board, or every line so far. */
  private drawDrawer(t: Trial): void {
    const node = this.trialUi?.drawer;
    if (!node) return;
    const which = this.drawer;
    node.hidden = !which;
    this.trialUi!.page.classList.toggle('trial--drawer', !!which);
    if (!which) {
      node.replaceChildren();
      return;
    }
    const close = el('button', { class: 'drawer__close', type: 'button', 'aria-label': 'Close' }, '×');
    close.addEventListener('click', () => this.openDrawer(null));
    const title = which === 'record' ? 'On the record' : which === 'board' ? (t.panel ? 'The grounds and the bench' : 'The board') : 'Everything said';
    const body = el('div', { class: 'drawer__body', tabindex: '0', role: 'group', 'aria-label': title });
    if (which === 'record') {
      body.append(el('p', { class: 'board__intro' }, t.panel ? 'What the trial record holds. Only answers it supports land.' : 'What the court has heard. Only points on the record land in a closing.'), this.recordList(t));
      if (!t.panel) body.append(...this.closingCheck(t));
    } else if (which === 'board') {
      const board = el('div', { class: 'board' });
      this.drawBoard(board, t);
      body.append(board);
    } else {
      const log = el('div', { class: 'log' }, ...t.state.log.map((e) => this.eventNode(e)).filter((n): n is HTMLElement => !!n));
      const live = this.stage?.shown ?? false;
      const toggle = el('button', { class: 'btn btn--quiet btn--small', type: 'button' }, live ? 'Text only (turn the courtroom off)' : 'Show the courtroom');
      toggle.addEventListener('click', () => {
        this.stage?.setLive(!live);
        window.setTimeout(() => this.drawDrawer(this.run.trial), 50);
      });
      body.append(log, toggle);
      requestAnimationFrame(() => (body.scrollTop = body.scrollHeight));
    }
    node.setAttribute('aria-label', title);
    node.replaceChildren(el('div', { class: 'drawer__head' }, el('h2', { class: 'drawer__title' }, title), close), body);
  }

  /** The line that last faded in, so drawing the box again doesn't repeat it. */
  private faded: TrialEvent | null = null;

  /** The subtitle box: the event playing now, and Next while more are waiting. */
  private drawSay(): void {
    const node = this.trialUi?.say;
    if (!node) return;
    const e = this.shown;
    const busy = this.stage?.busy ?? false;
    const live = this.stage?.shown ?? false;
    node.className = `say say--live glass${e ? ` say--${e.kind}` : ''}`;
    if (!e) {
      node.replaceChildren(el('p', { class: 'say__text' }, 'The court is in session.'));
      return;
    }
    const me = e.speaker === this.c.counsel.player;
    const plate =
      e.kind === 'line' || e.kind === 'verdict' ? this.name(e.speaker ?? '') : e.kind === 'ruling' ? (t => (t.panel ? 'The court' : this.name(this.c.judge.id)))(this.run.trial) : e.kind === 'jury' ? (this.c.verdictBy === 'panel' ? 'The bench' : 'The jury') : '';
    const text = el('p', { class: 'say__text' }, e.text);
    const unsaid = e !== this.faded;
    if (unsaid) fadeIn(text);
    this.faded = e;
    // A new part of the trial: how many actions it brings, and why.
    const t = this.run.trial;
    const budget = e.kind === 'phase' ? e.budget?.[t.player] : undefined;
    const fresh = budget ? el('p', { class: 'say__budget' }, budgetWords(budget, e.text === 'Closing arguments' || e.text === 'Submissions', !!t.panel)) : '';
    const opening = e.kind === 'phase' && t.state.log.find((x) => x.kind === 'phase') === e ? this.startWords(t) : null;
    const next = el('button', { class: 'say__next', type: 'button' }, 'Next ›');
    // After the last move the trial runs to its verdict: nothing of yours to skip to (playtest round 2, finding 33).
    const ending = !!t.state.verdict;
    const skip = e.kind === 'verdict' ? null : el('button', { class: 'say__tool', type: 'button' }, ending ? 'Skip to the verdict' : 'Skip to my move');
    next.addEventListener('click', () => this.stage?.skip());
    skip?.addEventListener('click', () => this.stage?.skipAll());
    text.addEventListener('click', () => this.stage?.skip());
    const log = el('button', { class: 'say__tool', type: 'button' }, 'Log');
    log.addEventListener('click', () => this.openDrawer('log'));
    // With the room off, the recorded voice is a button (the room plays it itself).
    const voice = !live && e.kind === 'line' ? voiceButton(e.lineId, e.speaker ?? '', this.c.counsel.player) : null;
    // Who they are, under the name, on each person's first line of the trial
    // (player experience suggestion 4).
    const at = t.state.log.indexOf(e);
    const firstLine = e.kind === 'line' && at >= 0 && !t.state.log.slice(0, at).some((x) => x.kind === 'line' && x.speaker === e.speaker);
    const role = firstLine ? roleOf(this.c, e.speaker ?? '') : '';
    const chips = this.scoreChips(t);
    // Said as one: who, the line, and what it moved.
    if (unsaid) announce([plate && `${plate}:`, e.text, ...(chips ? [...chips.children].map((x) => `${x.textContent}.`) : [])].filter(Boolean).join(' '));
    const keyboard = busy && (node.contains(document.activeElement) || adrift());
    node.replaceChildren(
      el('span', { class: `say__name${me ? ' say__name--me' : ''}` }, plate),
      role ? el('p', { class: 'say__role' }, role) : '',
      text,
      fresh,
      opening ? el('p', { class: 'say__budget' }, opening) : '',
      chips,
      // Once the lines have played and your moves show, the bar only keeps a
      // voice button: Log is in the top row too, and the moves need the room.
      busy || voice ? el('div', { class: 'say__bar' }, voice ?? '', busy ? log : '', busy && skip ? skip : '', el('span', { class: 'say__actions' }, busy ? next : '')) : '',
    );
    // Keep the keyboard on Next while lines play.
    if (keyboard) next.focus({ preventScroll: true });
  }

  /**
   * What the line on screen just changed, as chips under it: "Identity +6 ·
   * good for you", "Patience −5 · objection overruled". The arrow says which
   * way the meter went, the words say whether that helps you, so colour is
   * never the only sign.
   */
  private scoreChips(t: Trial): HTMLElement | '' {
    const moved = this.fresh(t);
    const chips: HTMLElement[] = [];
    for (const i of this.c.issues) {
      const d = moved.proof[i.id];
      if (!d) continue;
      const good = helps(t, d);
      chips.push(el('span', { class: `score ${good ? 'score--good' : 'score--bad'}` }, el('b', {}, `${d > 0 ? '▲' : '▼'} ${i.name} ${signed(d)}`), good ? ' · good for you' : ' · bad for you'));
    }
    for (const m of moved.patience) {
      chips.push(el('span', { class: `score ${m.delta > 0 ? 'score--good' : 'score--bad'}` }, el('b', {}, `Patience ${signed(m.delta)}`), ` · ${m.why}`));
    }
    if (!chips.length) return '';
    // After a skip, the chips add up every line skipped, not just the one showing.
    return el('div', { class: 'say__chips' }, this.skipped ? el('span', { class: 'say__since' }, 'While you skipped:') : '', ...chips);
  }

  /** What wins this case, in one or two sentences: on the opening card and in the Board drawer. */
  private goalWords(t: Trial): string {
    const bar = threshold(this.c);
    const claim = t.player === 'claim';
    if (t.panel) return claim ? `Two of the three justices must accept any one ground at ${bar}.` : `Keep every ground below ${bar} for at least two of the three justices.`;
    if (t.state.jury) return claim ? `Every juror must find every issue at ${bar} or more.` : `Every juror must find every issue at ${bar} to convict. Keep one issue below ${bar} in any juror's mind.`;
    return claim ? `To win, bring every issue to ${bar} or more.` : `To win, finish with any one issue below ${bar}.`;
  }

  /**
   * Before any evidence: what wins, then that the meters start where the file already stands, and
   * an issue already over the line is as good as admitted (Kelbo's choice,
   * playtest round 2, finding 28). Null once anything has moved a meter.
   */
  private startWords(t: Trial): string | null {
    if (t.panel || t.state.log.slice(0, this.revealed).some((x) => x.kind === 'proof')) return null;
    const bar = threshold(this.c);
    const start = proofAt(t, 0);
    const over = this.c.issues.filter((i) => (start[i.id] ?? 0) >= bar).map((i) => i.name);
    const list = over.length > 1 ? `${over.slice(0, -1).join(', ')} and ${over[over.length - 1]}` : over[0];
    const head = `${this.goalWords(t)} The meters start where the file already stands.`;
    if (!list) return head;
    // Every issue over the line: the defence isn't beaten yet, it has one to pull down (studio playtest, 25 December 2026).
    if (t.player !== 'claim' && over.length === this.c.issues.length) return `${head} ${over.length > 1 ? 'They all start' : 'It starts'} at ${bar} or more, so you have to pull one down.`;
    const them = over.length > 1 ? 'them' : 'it';
    const keep = t.player === 'claim' ? ` Keep ${them} there.` : '';
    return `${head} ${list} ${over.length > 1 ? 'start' : 'starts'} over the line: as good as admitted.${keep}`;
  }

  private drawBoard(node: HTMLElement, t: Trial): void {
    const s = t.state;
    const bar = threshold(this.c);
    const me = t.player;
    // On appeal an issue is a ground, and its meter is how far the court accepts it.
    const appeal = t.panel;
    const start = proofAt(t, 0);
    const meters = this.c.issues.map((i) => {
      const p = s.proof[i.id] ?? 0;
      const proved = p >= bar;
      const from = Math.floor(start[i.id] ?? 0);
      // Round down so the number never contradicts the label (74.6 is "74 · doubt").
      const shown = Math.floor(p);
      const word = appeal ? (proved ? 'made out' : 'not yet') : proved ? 'proved' : 'doubt';
      const long = appeal ? (proved ? 'made out' : 'not made out') : proved ? 'proved' : 'reasonable doubt';
      return el(
        'div',
        { class: `issue${proved ? ' issue--proved' : ' issue--doubt'}` },
        el('div', { class: 'issue__top' }, el('span', { class: 'issue__name' }, i.name), el('span', { class: 'issue__val' }, `${shown} · ${word}`)),
        // The plain question the issue asks (player experience suggestion 4).
        i.question ? el('p', { class: 'issue__q' }, i.question) : '',
        el(
          'div',
          { class: 'meter', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(shown), 'aria-label': `${i.name}: ${shown}, ${long}` },
          el('span', { class: 'meter__fill', style: `width:${p}%` }),
          el('span', { class: 'meter__bar', style: `left:${bar}%` }),
        ),
        // Where it started: what the file already shows (Kelbo's choice, playtest round 2, finding 28).
        appeal ? '' : el('p', { class: 'issue__from' }, from >= bar ? `Started at ${from}, over the line: the file already proves it, as good as admitted.` : `Started at ${from}: what the file already shows.`),
      );
    });
    node.replaceChildren(
      el('div', { class: 'board__issues' }, ...meters),
      (appeal ? this.benchBox(t) : this.juryBox(t)) ?? '',
      el(
        'p',
        { class: 'board__stats' },
        el('span', {}, `Your actions ${Math.max(0, s.ap[me])}`),
        el('span', {}, `Theirs ${Math.max(0, s.ap[t.opponent])}`),
        el('span', {}, `${appeal ? "The bench's" : "Judge's"} patience ${Math.round(s.patience[me])}`),
      ),
      el('p', { class: 'board__goal' }, this.goalWords(t)),
      this.themesLine(t) ?? '',
      whosWho(this.c, this.metInTrial(t), (id) => this.name(id)) ?? '',
      this.howScoresWork(t),
    );
  }

  /** The themes the player opened on, and the issues each one strengthens. */
  private themesLine(t: Trial): HTMLElement | null {
    const mine = t.themesFor(t.player);
    if (!mine.length) return null;
    return el(
      'p',
      { class: 'board__themes' },
      el('b', {}, 'Your themes: '),
      mine.map((th) => `${th.label} (${this.issueNames(th.issues)})`).join('; '),
      `. Your helpful moves on ${mine.length > 1 ? 'those issues' : 'that issue'} count 20% more.`,
    );
  }

  /** Everyone the player has met or will meet in this trial: the bench, counsel,
   *  the accused or client, the witnesses they can call, and anyone who has spoken. */
  private metInTrial(t: Trial): string[] {
    const ids = [this.c.judge.id, this.c.counsel.opponent, accusedOf(this.c), this.c.intake.client];
    for (const w of t.callable(t.player)) ids.push(w.id);
    for (const e of t.state.log.slice(0, Math.max(this.revealed, 1))) if (e.kind === 'line' && e.speaker) ids.push(e.speaker);
    return ids;
  }

  /** The four numbers in plain words: what each is, what moves it, how they add up. */
  private howScoresWork(t: Trial): HTMLElement {
    const bar = threshold(this.c);
    const appeal = !!t.panel;
    const judge = appeal ? 'the bench' : 'the judge';
    const claim = appeal ? 'the appellant' : this.c.kind === 'criminal' ? 'the Crown' : 'the plaintiff';
    const want = t.player === 'claim' ? `you want them at ${bar} or more` : `you want them kept under ${bar}`;
    const step = TUNING.ap.patienceStep;
    const d = this.c.difficulty;
    return el(
      'section',
      { class: 'how', 'aria-label': 'How the numbers work' },
      el('h3', { class: 'how__title' }, 'How the numbers work'),
      el(
        'dl',
        { class: 'how__list' },
        howItem(
          'Actions',
          `Every move costs actions; the cost is on its button. Each part of the trial (each side's case, then closing) starts with a fresh set for each side: a base amount, more for every witness in that part, and 1 more or less for each ${step} points ${judge}'s patience is above or below 50. Left-over actions don't carry into the next part; resting early turns them into patience.`,
        ),
        howItem(
          appeal ? 'Grounds' : 'Issues',
          `Each meter shows how far ${claim} has made out that ${appeal ? 'ground' : 'issue'}, from 0 to 100, and the mark is the ${bar} it must reach: ${want}. Answers, exhibits, objections and closing arguments move them, and each change shows under the line that caused it.`,
        ),
        howItem(
          'Patience',
          `How ${judge} feels about you, from 0 to 100. Sustained objections and resting early raise it; overruled objections, questions that go nowhere, bullying a witness and points that aren't on the record lower it. It changes how many actions you get at the start of each part.`,
        ),
        howItem(
          'Composure and credibility',
          `Every witness has both, from 0 to 100, shown above your moves while they're on the stand. Composure is how steady they are: pressing and impeaching wear it down, a recess restores it, and a witness at 0 breaks and gives up what they were holding back. Credibility is how far the court believes them: it scales how much each answer moves the meters, and an impeachment cuts it (taking back part of what they already said).`,
        ),
        howItem(
          'Moves',
          `Question: ask for an answer (1 action). Press: push a weak point hard (2): it lands more often on a shaken witness, but a calm one can hold firm and it swings back; pressing a sympathetic witness costs patience. Put it to them: when a witness denies something you found proof of, confront them with it (1); it always lands, and they're believed less after. Impeach: confront the witness with something you found that contradicts them (2); if they haven't said the thing yet, you pin them to it first. Exhibit: put evidence on the record through the witness on the stand (1). Object: opposing counsel will try questions the rules don't allow. Before the answer, name the ground (1): get it right and the answer never comes; a wrong one costs patience. Recess: once a trial, steady your own witness (3).`,
        ),
        howItem(
          appeal ? 'Your argument' : 'Theory and themes',
          appeal
            ? `The lead argument you picked in the factum shifts where the grounds start. Your two opening themes make your helpful moves on their grounds count 20% more.`
            : `The theory you picked in pretrial is your story of the case: it shifts where the meters start and decides which themes you can open on. Your two opening themes make your helpful moves on their issues count 20% more for the whole trial, closing included.`,
        ),
        howItem(
          'On the record',
          `Everything said in court, every exhibit entered and every impeachment. The "On the record" button lists it. ${appeal ? 'Only submissions the record supports land.' : 'A closing argument lands only if what it needs is on that list; the rest backfire.'}`,
        ),
        howItem(
          'Record points',
          `Only the result earns them: ${recordPoints(d, 'win')} for a win on this case, ${recordPoints(d, 'partial')} for a partial result (a deal counts as one), 0 for a loss. They add up across each stage of your career, and half a stage's possible points, plus a win in its make-or-break case, earns the promotion.`,
        ),
      ),
    );
  }

  /**
   * The bench (Court of Appeal): the three justices, the grounds each cares
   * about most, and which way each leans. From difficulty 4 the lean is
   * hidden: read it from their nods and frowns.
   */
  private benchBox(t: Trial): HTMLElement | null {
    const jury = t.state.jury;
    const justices = t.c.panel?.justices;
    if (!jury || !justices) return null;
    // A paralegal who reads the room (the jury-reader perk) keeps the leans visible.
    const meters = this.c.difficulty < TUNING.jury.hideMetersFrom || !!t.prep.perks?.includes('jury-reader');
    const ground = (id: string): string => this.c.issues.find((i) => i.id === id)?.name ?? id;
    const word = (lean: number): string => (lean >= 3 ? 'leaning to the appellant' : lean <= -3 ? 'leaning to the respondent' : 'open');
    return el(
      'div',
      { class: 'jury', 'aria-label': 'The bench' },
      el('p', { class: 'jury__title' }, meters ? 'The bench' : 'The bench (watch them: no meters at this level)'),
      ...justices.map((j) => {
        const st = jury[j.id];
        if (!st) return null;
        const leanPct = 50 + (st.lean / TUNING.jury.lean.max) * 50;
        return el(
          'div',
          { class: 'jury__bloc' },
          el('div', { class: 'issue__top' }, el('span', { class: 'issue__name' }, `${this.name(j.id)}${j.id === this.c.judge.id ? ' (presiding)' : ''}`), el('span', { class: 'issue__val' }, meters ? word(st.lean) : '')),
          el('p', { class: 'muted' }, `Cares most about: ${j.listens.map(ground).join(', ') || 'nothing in particular'}`),
          meters ? el('div', { class: 'jury__lean', 'aria-label': `${this.name(j.id)}: ${word(st.lean)}` }, el('span', { class: 'jury__mark', style: `left:${leanPct}%` })) : null,
        );
      }),
    );
  }

  /**
   * The jury box (King's Bench): each bloc, how closely it's listening and
   * which way it leans. From difficulty 4 the meters are hidden and only
   * the jurors' behaviour shows, unless a junior who reads juries sits second chair.
   */
  private juryBox(t: Trial): HTMLElement | null {
    const jury = t.state.jury;
    const blocs = this.c.jury?.blocs;
    if (!jury || !blocs) return null;
    const meters = this.c.difficulty < TUNING.jury.hideMetersFrom || !!t.prep.perks?.includes('jury-reader');
    return el(
      'div',
      { class: 'jury', 'aria-label': 'The jury' },
      el('p', { class: 'jury__title' }, meters ? 'The jury' : 'The jury (watch them: no meters at this level)'),
      ...blocs.map((b) => {
        const st = jury[b.id];
        if (!st) return null;
        const words = `${attentionWord(st)}, ${leanWord(st, this.c.kind)}`;
        // Lean runs from -12 (defence) to +12 (the side with the burden): drawn as a marker on a centred track.
        const leanPct = 50 + (st.lean / TUNING.jury.lean.max) * 50;
        return el(
          'div',
          { class: 'jury__bloc' },
          el('div', { class: 'issue__top' }, el('span', { class: 'issue__name' }, `${b.label} (${b.size})`), el('span', { class: 'issue__val' }, meters ? words : attentionWord(st))),
          meters
            ? el(
                'div',
                { class: 'jury__meters' },
                el('div', { class: 'meter meter--thin', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(st.attention)), 'aria-label': `${b.label}: attention ${Math.round(st.attention)}` }, el('span', { class: 'meter__fill', style: `width:${st.attention}%` })),
                el('div', { class: 'jury__lean', 'aria-label': `${b.label}: ${leanWord(st, this.c.kind)}` }, el('span', { class: 'jury__mark', style: `left:${leanPct}%` })),
              )
            : null,
        );
      }),
    );
  }

  /** One log entry. Null for entries the log leaves out: a bare ruling (the
   *  judge's own line says it) and a change too small to show as a whole
   *  number (playtest round 2, finding 32). */
  private eventNode(e: TrialEvent): HTMLElement | null {
    switch (e.kind) {
      case 'phase':
        return el('h3', { class: 'log__phase' }, e.text);
      case 'line': {
        const mine = e.speaker === this.c.counsel.player;
        return el(
          'p',
          { class: `log__line${mine ? ' log__line--me' : ''}` },
          el('b', {}, `${this.name(e.speaker ?? '')}: `),
          e.text,
          voiceButton(e.lineId, e.speaker ?? '', this.c.counsel.player),
        );
      }
      case 'ruling':
        return null;
      case 'proof': {
        // Whole numbers, like the meters and the chips under each line.
        const parts = Object.entries(e.effects ?? {})
          .filter(([, d]) => Math.round(d) !== 0)
          .map(([id, d]) => `${this.c.issues.find((i) => i.id === id)?.name ?? id} ${d > 0 ? '▲' : '▼'} ${Math.abs(Math.round(d))}`);
        return parts.length ? el('p', { class: 'log__proof' }, parts.join(' · ')) : null;
      }
      case 'verdict':
        return el('p', { class: 'log__verdict' }, `${this.name(e.speaker ?? '')}: ${e.text}`);
      case 'jury':
        return el('p', { class: 'log__jury' }, e.text);
      default:
        return el('p', { class: 'log__note' }, e.text);
    }
  }

  /** The moves that just appeared, and when: a tap meant for the Next that stood there isn't a move. */
  private movesAt = 0;

  private act(a: Action): void {
    this.objecting = false;
    this.resting = false;
    const t = this.run.trial;
    t.act(a);
    this.run.update();
    this.picks.clear();
    // The verdict plays in the courtroom before the result page.
    if (this.run.state.stage !== 'trial') {
      this.holdTrial = true;
      this.putOnRecord();
    }
    this.render();
  }

  /** After a tick: the list is drawn again, and stays scrolled where the finger left it. */
  private redrawPicks(t: Trial): void {
    const list = () => this.trialUi?.moves.querySelector('.moves__scroll');
    const at = list()?.scrollTop ?? 0;
    this.drawMoves(t);
    const now = list();
    if (now) now.scrollTop = at;
  }

  /** The player's move: a prompt line, then up to a handful of buttons. Hidden while lines play. */
  private drawMoves(t: Trial): void {
    const node = this.trialUi?.moves;
    if (!node) return;
    const busy = this.stage?.busy ?? false;
    node.hidden = busy;
    const was = this.trialUi!.page.classList.contains('trial--busy');
    this.trialUi!.page.classList.toggle('trial--busy', busy);
    // The gap the room shows through changes size with the moves: re-aim.
    if (was !== busy) requestAnimationFrame(() => this.stage?.refit());
    if (busy) return;
    if (was) this.movesAt = performance.now();
    const prompt = t.prompt;
    const choices = t.choices();
    const s = t.state;
    const stand = s.stand ? this.name(s.stand) : '';
    const ap = Math.max(0, s.ap[t.player]);
    const parts: (HTMLElement | null)[] = [];
    // The button that confirms a pick (the opening, the closing) sits under
    // the list, never inside it, so a long list can't push it off screen.
    let foot: HTMLElement | null = null;
    let head = '';
    let note = '';
    switch (prompt) {
      case 'themes': {
        const need = t.themeCount;
        head = `Opening: pick ${need} themes`;
        note = 'Your helpful moves on their issues count 20% more.';
        for (const th of t.theory.themes) {
          const on = this.picks.has(th.id);
          const b = this.move(null, th.label, '', () => {
            if (on) this.picks.delete(th.id);
            else if (this.picks.size < need) this.picks.add(th.id);
            this.redrawPicks(t);
          }, on);
          // Each theme names the issues it helps you on (player experience suggestion 4). Not
          // "strengthens": the defence wants its issues low (studio playtest, 25 December 2026).
          b.querySelector('.move__label')?.append(el('span', { class: 'move__status' }, `Helps you on: ${this.issueNames(th.issues)}`));
          parts.push(b);
        }
        foot = this.button(`Make the opening (${this.picks.size} of ${need})`, () => this.act({ type: 'themes', ids: [...this.picks] }), 'btn btn--primary', { disabled: this.picks.size !== need });
        break;
      }
      case 'objection': {
        const grounds = choices.filter((c) => c.action.type === 'object');
        const groundGrid = () =>
          grounds.length ? el('div', { class: 'moves__grid' }, ...grounds.map((c) => this.move(null, GROUND_LABEL[c.tag as Ground], cost(c.cost), () => this.act(c.action), undefined, `Object: ${GROUND_LABEL[c.tag as Ground]}, ${cost(c.cost)}`))) : null;
        // What the four grounds mean, a tap away: open or shut, it stays that way through the trial.
        const groundHelp = () => {
          if (!grounds.length) return null;
          const help = el(
            'details',
            { class: 'grounds' },
            el('summary', {}, 'What do these mean?'),
            el('dl', { class: 'how__list' }, ...grounds.map((c) => howItem(GROUND_LABEL[c.tag as Ground], GROUND_HELP[c.tag as Ground]))),
          ) as HTMLDetailsElement;
          help.open = this.groundsOpen;
          help.addEventListener('toggle', () => (this.groundsOpen = help.open));
          return help;
        };
        // Stage 1 teaches objections with the full prompt on every question
        // (Kelbo's choice, playtest round 2, finding 25).
        if (this.c.stage === 1) {
          head = 'Object before the answer?';
          note = 'A wrong ground costs patience.';
          parts.push(groundGrid());
          for (const c of choices.filter((x) => x.action.type !== 'object')) parts.push(this.choiceMove(c));
          parts.push(groundHelp());
          break;
        }
        // From stage 2 the stop folds into the line (player experience
        // suggestion 1): Next lets the witness answer, Object opens the grounds.
        // The pause comes on every question counsel asks, so it gives nothing away.
        const allow = choices.find((c) => c.action.type === 'allow');
        const recess = choices.find((c) => c.action.type === 'recess');
        if (this.objecting && grounds.length) {
          head = 'Object: on what ground?';
          note = 'A wrong ground costs patience.';
          parts.push(groundGrid(), groundHelp());
          const back = el('button', { class: 'move move--quiet', type: 'button' }, 'Never mind: let them answer');
          back.addEventListener('click', () => {
            this.objecting = false;
            if (allow) this.act(allow.action);
          });
          parts.push(back);
          break;
        }
        head = 'The witness is about to answer';
        const next = el('button', { class: 'btn btn--primary moves__next', type: 'button' }, 'Next ›');
        if (allow) next.addEventListener('click', () => this.act(allow.action));
        const row = el('div', { class: 'moves__fold' }, next);
        if (grounds.length) {
          const object = el('button', { class: 'btn moves__object', type: 'button', 'aria-label': 'Object to the question', 'data-hotkey': 'o' }, 'Object!');
          object.addEventListener('click', () => {
            this.objecting = true;
            this.drawMoves(t);
            (node.querySelector('.moves__grid button') as HTMLElement | null)?.focus();
          });
          row.append(object);
        }
        parts.push(row);
        if (recess) parts.push(this.choiceMove(recess));
        // Keep the keyboard on Next, like the lines before it.
        requestAnimationFrame(() => next.focus());
        break;
      }
      case 'call': {
        // Closing with nobody called asks first, like resting (studio playtest, 25 December 2026).
        const lost = this.resting ? t.restGivesUp() : null;
        if (lost) {
          head = 'Close your case without calling anyone?';
          note = `You give up ${lost.witnesses === 1 ? 'your only witness' : lost.witnesses === 2 ? 'both your witnesses' : `all ${lost.witnesses} of your witnesses`}. You can't undo this.`;
          parts.push(this.restAsk(t, 'Close it'));
          break;
        }
        head = 'Your case: call a witness, or close your case';
        for (const c of choices) parts.push(this.choiceMove(c));
        break;
      }
      case 'direct':
      case 'cross': {
        // Resting can't be undone, so it asks first, but only while there is something to give up.
        const lost = this.resting ? t.restGivesUp() : null;
        if (lost) {
          head = 'Rest for this part of the trial?';
          note = this.restWarning(lost, prompt, stand);
          parts.push(this.restAsk(t, 'Rest'));
          break;
        }
        head = `${prompt === 'direct' ? 'Direct examination' : 'Cross-examine'}: ${stand}`;
        note = this.witnessState(t);
        for (const c of choices) parts.push(this.choiceMove(c));
        break;
      }
      case 'question': {
        const q = t.question;
        head = `${q ? this.name(q.justice) : 'The bench'} has a question`;
        note = "Answer from the record: an answer it doesn't support backfires.";
        for (const c of choices) parts.push(this.choiceMove(c));
        break;
      }
      case 'closing': {
        // "Arguments", not "points": record points are something else.
        head = t.panel ? `Submissions: up to ${ap}, in order (1 action each)` : `Closing: pick up to ${plural(ap, 'argument', 'arguments')} (1 action each)`;
        note = t.panel ? 'A justice may stop you with a question. Only what the record supports lands.' : "Only what's on the record lands; the rest backfires.";
        // Arguments the player could never have proved with what they found stay hidden:
        // their labels would give away facts (playtest round 1).
        for (const c of choices.filter((ch) => t.earnable(t.player, this.c.closing.find((pt) => pt.id === (ch.action as { ids: string[] }).ids[0])?.needs))) {
          const id = (c.action as { ids: string[] }).ids[0] as string;
          const on = this.picks.has(id);
          const order = on ? [...this.picks].indexOf(id) + 1 : 0;
          const b = this.move(on && t.panel ? String(order) : null, c.label, '', () => {
            if (on) this.picks.delete(id);
            else if (this.picks.size < ap) this.picks.add(id);
            this.redrawPicks(t);
          }, on);
          // Each argument says whether it's on the record, and what's missing if
          // not (playtest round 1, finding 1): the rule stays, the surprise goes.
          b.querySelector('.move__label')?.append(this.closingStatus(t, this.c.closing.find((pt) => pt.id === id)?.needs, true));
          parts.push(b);
        }
        foot = this.button(t.panel ? 'Make your submissions' : `Close (${plural(this.picks.size, 'argument', 'arguments')})`, async () => {
          if (!this.picks.size && !(await ask({ title: t.panel ? 'Sit down without making a submission?' : 'Close without making an argument?', text: 'This is your last word before the verdict.', yes: t.panel ? 'Sit down' : 'Close', no: 'Go back' }))) return;
          this.act({ type: 'close', ids: [...this.picks] });
        }, this.picks.size ? 'btn btn--primary' : 'btn btn--set');
        break;
      }
      case 'done':
        head = t.panel ? 'The court has decided' : 'The verdict is in';
        parts.push(
          this.button(t.panel ? 'See the decision ›' : 'See the verdict ›', () => {
            this.holdTrial = false;
            this.render();
          }, 'btn btn--primary'),
        );
        break;
    }
    // Only the list scrolls. A fade and "More below" show while some of it is
    // out of sight, so a long list never just ends at the edge (playtest round 1).
    const list = el('div', { class: 'moves__list' }, ...parts.filter((p): p is HTMLElement => !!p));
    const more = el('p', { class: 'moves__more', 'aria-hidden': 'true' }, 'More below ↓');
    const scroller = el('div', { class: 'moves__scroll' }, list, more);
    const hint = () => {
      const hidden = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight > 4;
      scroller.classList.toggle('moves__scroll--more', hidden);
    };
    scroller.addEventListener('scroll', hint, { passive: true });
    node.replaceChildren(
      el('div', { class: 'moves__head' }, el('span', { class: 'moves__prompt' }, head), prompt !== 'done' && prompt !== 'themes' ? this.actionsMeter(t) : ''),
      note ? el('p', { class: 'moves__note' }, note) : '',
      scroller,
      foot ? el('div', { class: 'moves__foot' }, foot) : '',
    );
    numbered(list.querySelectorAll('.move'));
    // The button that had the keyboard went with the last line: start at what's being asked.
    const asked = node.querySelector<HTMLElement>('.moves__prompt');
    if (asked && adrift()) {
      asked.tabIndex = -1;
      asked.focus({ preventScroll: true });
    }
    this.fitMoves();
    requestAnimationFrame(hint);
  }

  /**
   * The moves shrink to fit under the rest of the page, but never so far that
   * the button under the list goes off the screen: past that the page scrolls,
   * and starts at the moves (a small phone, or larger text).
   */
  private fitMoves(): void {
    const ui = this.trialUi;
    const list = ui?.moves.querySelector<HTMLElement>('.moves__scroll');
    if (!ui || !list || ui.moves.hidden) return;
    const { page, moves } = ui;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const rest = [...moves.children].reduce((sum, x) => sum + (x === list ? 0 : x.getBoundingClientRect().height), 0);
    const style = getComputedStyle(moves);
    const frame = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.rowGap) * (moves.childElementCount - 1) + 2;
    const showing = (rems: number): void => {
      moves.style.minHeight = `${Math.ceil(rest + frame + Math.min(list.scrollHeight, rems * rem))}px`;
    };
    showing(3.2);
    if (page.scrollHeight <= page.clientHeight + 1) return;
    showing(7); // scrolling anyway: room for a couple of rows
    page.scrollTop = page.scrollHeight;
  }

  /** The player's actions this part, as dots: filled ones are left, hollow ones spent. Tap for how they work. */
  private lastActions: { phase: number; left: number } | null = null;

  private actionsMeter(t: Trial): HTMLElement {
    const left = Math.max(0, t.state.ap[t.player]);
    const total = Math.max(left, budgetNow(t)?.total ?? left);
    // Spent since the last move in this part: those dots fade out.
    const phase = t.state.log.reduce((n, e, i) => (e.kind === 'phase' ? i : n), -1);
    const before = this.lastActions && this.lastActions.phase === phase ? this.lastActions.left : left;
    this.lastActions = { phase, left };
    const dots = el(
      'span',
      { class: 'actions__dots', 'aria-hidden': 'true' },
      ...Array.from({ length: Math.min(total, 16) }, (_, i) => el('i', { class: i < left ? 'on' : i < before ? 'spent' : '' })),
    );
    const b = el(
      'button',
      { class: 'actions', type: 'button', 'aria-label': `Actions: ${left} of ${total} left for this part of the trial. How actions work` },
      el('span', { class: 'actions__label' }, 'Actions'),
      dots,
      el('span', { class: 'actions__count' }, `${left} left`),
    );
    b.addEventListener('click', () => this.openDrawer('board'));
    return b;
  }

  /** A witness's composure and credibility, for the moves' note. */
  private witnessState(t: Trial): string {
    const stand = t.state.stand;
    if (!stand) return '';
    const ws = t.ws(stand);
    const state = `Composure ${Math.round(ws.composure)} · credibility ${Math.round(ws.credibility)}`;
    // On cross, the actions have to last for the witnesses still to come (studio playtest, 25 December 2026).
    const more = t.prompt === 'cross' && t.caller && !t.state.rested[t.caller] ? t.callable(t.caller).length : 0;
    return more ? `${state} · ${plural(more, 'more witness', 'more witnesses')} to come` : state;
  }

  /** One move button: a tag chip (Press, Impeach...), the label, the cost. `on` makes it a toggle. */
  private move(tag: string | null, label: string, cost: string, onClick: () => void, on?: boolean, aria?: string): HTMLButtonElement {
    const toggle = on !== undefined;
    const b = el(
      'button',
      { class: `move${on ? ' move--on' : ''}${toggle ? ' move--pick' : ''}`, type: 'button', ...(toggle ? { 'aria-pressed': on ? 'true' : 'false' } : {}), ...(aria ? { 'aria-label': aria } : {}) },
      toggle ? el('span', { class: 'move__check', 'aria-hidden': 'true' }, on ? (tag ?? '✓') : '') : null,
      tag && !toggle ? el('span', { class: `move__tag move__tag--${tag.toLowerCase()}` }, tag) : null,
      el('span', { class: 'move__label' }, label),
      cost ? el('span', { class: 'move__cost' }, cost) : null,
    );
    b.addEventListener('click', onClick);
    return b;
  }

  /** The two buttons that settle a rest: keep going, or do it. */
  private restAsk(t: Trial, word: string): HTMLElement {
    const back = el('button', { class: 'btn btn--primary moves__next', type: 'button' }, 'Keep going');
    back.addEventListener('click', () => {
      this.resting = false;
      this.drawMoves(t);
    });
    const rest = el('button', { class: 'btn', type: 'button' }, word);
    rest.addEventListener('click', () => this.act({ type: 'rest' }));
    requestAnimationFrame(() => back.focus());
    return el('div', { class: 'moves__fold' }, back, rest);
  }

  private choiceMove(c: Choice): HTMLButtonElement {
    // With no actions left, closing your case is the move to make, so it stops looking switched off.
    const spent = this.run.trial.prompt === 'call' && this.run.trial.state.ap[this.run.trial.player] < TUNING.cost.question;
    const quiet = c.action.type === 'finish' || (c.action.type === 'rest' && !spent) || c.action.type === 'allow';
    if (quiet) {
      const b = el('button', { class: 'move move--quiet', type: 'button' }, c.label);
      b.addEventListener('click', () => {
        const t = this.run.trial;
        if (c.action.type === 'rest' && t.restGivesUp()) {
          this.resting = true;
          this.drawMoves(t);
        } else this.act(c.action);
      });
      return b;
    }
    const tag = c.tag === 'put' ? 'Proof' : c.tag && c.tag !== 'question' && c.tag !== 'answer' ? `${c.tag[0]?.toUpperCase()}${c.tag.slice(1)}` : null;
    const b = this.move(tag, c.tag === 'put' ? `Put it to them: ${c.label}` : c.label, c.cost ? cost(c.cost) : '', () => this.act(c.action));
    // What the button does, in words (player experience suggestion 4): who a
    // witness is, and how likely a press is to land.
    const says = this.moveWords(c);
    if (says) b.querySelector('.move__label')?.append(el('span', { class: 'move__status' }, says));
    return b;
  }

  /** What resting now gives up, in words, before the player does it. */
  private restWarning(lost: NonNullable<ReturnType<Trial['restGivesUp']>>, exam: 'direct' | 'cross', stand: string): string {
    const items = [
      lost.moves ? `${plural(lost.moves, 'move', 'moves')} with ${stand}` : '',
      lost.witnesses ? `${exam === 'direct' ? 'calling' : 'cross-examining'} ${plural(lost.witnesses, 'more witness', 'more witnesses')}` : '',
      lost.objections ? 'your objections' : '',
    ].filter(Boolean);
    const list = items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}` : items[0];
    return `You give up ${list}. Your unused actions turn into patience. You can't undo this.`;
  }

  /** The line under a move's label, or '' for none. */
  private moveWords(c: Choice): string {
    const t = this.run.trial;
    if (c.action.type === 'call') {
      const role = roleOf(this.c, c.action.witness);
      const s = t.state;
      if (s.ap[t.player] >= TUNING.cost.question) return role;
      // With nothing left to ask with, calling them only hands them over (studio playtest, 25 December 2026).
      const theirs = !s.rested[t.opponent] && s.ap[t.opponent] >= TUNING.cost.question;
      const who = t.partyName(t.opponent).replace(/^The/, 'the');
      return `${role ? `${role} · ` : ''}No actions left: you can't ask them anything${theirs ? `, but ${who} can` : ''}`;
    }
    if (c.tag === 'press' && t.state.stand) {
      const stand = t.state.stand;
      const ws = t.ws(stand);
      const odds = pressWords(pressChance(ws));
      const line = t.witness(stand).cross.find((x) => x.id === (c.action as { id: string }).id);
      const proof = line && t.canPut(line, t.player) ? ` · you can prove it: keep ${cost(TUNING.cost.put)} back in case they deny it` : '';
      return `${odds}${proof}${t.witness(stand).sympathetic ? ` · sympathetic: the judge won't like it` : ''}`;
    }
    if (c.tag === 'put') return 'They denied it, and you can prove it. This always lands.';
    return '';
  }

  /** Issue ids as their names: "Identity and Knowing it was stolen". */
  private issueNames(ids: string[]): string {
    const names = ids.map((id) => this.c.issues.find((i) => i.id === id)?.name ?? id);
    return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : (names[0] ?? '');
  }

  /** A record id in words, for what an argument still needs, matching the record list: "Lorraine Becker · Her glasses". */
  private needName(id: string): string {
    const [kind, ref] = id.split(':') as [string, string];
    const w = this.c.witnesses.find((x) => x.direct.some((d) => d.id === ref) || x.cross.some((d) => d.id === ref));
    const line = w?.direct.find((d) => d.id === ref) ?? w?.cross.find((d) => d.id === ref);
    if (kind === 'said' && w && line) return `${this.name(w.id)} · ${line.topic}`;
    if (kind === 'impeached' && w && line) return `${this.name(w.id)} impeached · ${line.topic}`;
    if (kind === 'exhibit') return `Exhibit · ${this.c.evidence.find((e) => e.id === ref)?.name ?? ref}`;
    if (kind === 'broken') return `${this.name(ref)} breaking down`;
    if (kind === 'granted') return 'The motion granted';
    // At the Court of Appeal a point rests on what the prep turned up: name the lead that holds it.
    if (kind === 'fact') return this.c.investigation.leads.find((l) => l.reveals.includes(id))?.label ?? 'something you didn’t find';
    return id;
  }

  /**
   * "✓ On the record", or "Not yet. Needs ..." for a closing argument. At
   * closing (`final`) a missing piece can't come any more, so it says the
   * argument would backfire. Words and a mark, never colour alone.
   */
  private closingStatus(t: Trial, needs: string[] | undefined, final: boolean): HTMLElement {
    const missing = (needs ?? []).filter((n) => !t.state.record.includes(n));
    if (!missing.length) return el('span', { class: 'move__status move__status--on' }, '✓ On the record');
    const what = missing.map((n) => this.needName(n)).join('; ');
    if (missing.every((n) => n.startsWith('fact:'))) return el('span', { class: 'move__status move__status--off' }, `You didn’t find this in the record, so it would backfire. It was in: ${what}`);
    return el('span', { class: 'move__status move__status--off' }, final ? `Not on the record, so it would backfire. Needs ${what}` : `Not yet. Needs ${what}`);
  }

  /** The record drawer's list of your closing arguments and what each still needs. */
  private closingCheck(t: Trial): HTMLElement[] {
    const mine = this.c.closing.filter((pt) => pt.party === t.player && t.earnable(t.player, pt.needs));
    if (!mine.length) return [];
    return [
      el('h3', { class: 'drawer__h' }, 'Your closing arguments'),
      el('p', { class: 'board__intro' }, 'From what you found. Each lands only once what it needs is on the record.'),
      el('ul', { class: 'closing-check' }, ...mine.map((pt) => el('li', {}, el('span', {}, pt.label), this.closingStatus(t, pt.needs, false)))),
    ];
  }

  private recordList(t: Trial): HTMLElement {
    const items = t.state.record.map((id) => {
      const [kind, ref] = id.split(':') as [string, string];
      let text = id;
      const w = this.c.witnesses.find((x) => x.direct.some((d) => d.id === ref) || x.cross.some((d) => d.id === ref));
      const line = w?.direct.find((d) => d.id === ref) ?? w?.cross.find((d) => d.id === ref);
      if (kind === 'said' && w && line) text = `${this.name(w.id)}: ${line.topic}`;
      if (kind === 'impeached' && w && line) text = `${this.name(w.id)} impeached: ${line.topic}`;
      if (kind === 'exhibit') text = `Exhibit: ${this.c.evidence.find((e) => e.id === ref)?.name ?? ref}`;
      if (kind === 'broken') text = `${this.name(ref)} broke down`;
      return el('li', {}, text);
    });
    return el('ul', { class: 'record' }, ...(items.length ? items : [el('li', { class: 'muted' }, 'Nothing yet.')]));
  }

  // ---- Result ----------------------------------------------------------------------
  //
  // On the set: after a trial, over the courtroom with the camera on the
  // judge; after a deal or a withdrawn charge, over your desk. Three pages
  // (the verdict, how the issues landed and the memento, what people said),
  // paged on a phone; on a PC the first two sit side by side.

  /** The result page showing (0 the verdict, 1 how it landed, 2 what they said). */
  private resultPage = 0;
  /** From stage 2: the player tapped Object and the grounds are showing. */
  private objecting = false;
  /** The player tapped Rest with something still to lose, and is being asked if they're sure. */
  private resting = false;
  /** "What do these mean?" under the grounds for objecting is open. */
  private groundsOpen = false;
  /** The result's music sting has played. */
  private stung = false;
  /** The gallery and the clerk have answered the verdict (once, not on every page turn). */
  private reacted = false;
  /** The case file's opening sound has played. */
  private fileOpened = false;

  /**
   * What this case could have been worth, with the one you got marked:
   * "Win 20 · Partial 8 · Loss 0". Record points are the only score that
   * lasts past the courtroom, so the result says where they come from.
   */
  private pointsScale(outcome: 'win' | 'partial' | 'loss', via: string, points: number): HTMLElement {
    const d = this.c.difficulty;
    const appealWin = via === 'appeal';
    // A withdrawal that wasn't fair pays a quarter of a partial (playtest round 2, finding 27): show what it paid.
    const partial = recordPoints(d, 'partial');
    const short = outcome === 'partial' && via === 'withdrawn' && points < partial;
    const steps: [string, number, boolean][] = [
      [appealWin ? 'Appeal win' : 'Win', recordPoints(d, appealWin ? 'appealWin' : 'win'), outcome === 'win'],
      ['Partial', partial, outcome === 'partial' && !short],
      ...(short ? ([['Withdrawn', points, true]] as [string, number, boolean][]) : []),
      ['Loss', 0, outcome === 'loss'],
    ];
    const got = steps.find((x) => x[2]);
    return el(
      'p',
      { class: 'points-scale', 'aria-label': `${got?.[0] ?? ''}: ${points} record points. This case paid ${steps.map(([n, p]) => `${n.toLowerCase()} ${p}`).join(', ')}.` },
      el('span', { class: 'points-scale__label', 'aria-hidden': 'true' }, 'Record points'),
      ...steps.map(([name, pts, on]) => el('span', { class: `points-scale__step${on ? ' points-scale__step--got' : ''}`, 'aria-hidden': 'true' }, `${name} ${pts}`, on ? ' ✓' : '')),
    );
  }

  /** The first finish of a case goes on the career record; replays are practice. At a trial's
   *  end that is as the verdict comes in, so leaving before the result page changes nothing. */
  private putOnRecord(): void {
    if (this.quick || !this.run.state.result) return;
    const career = loadSlot(this.seat.path);
    if (onRecord(career, this.c.id)) return;
    addToRecord(career, this.recordEntry());
    saveCareer(career, false);
    this.counted = this.stamp = true;
  }

  /** Leaving the case: count the day's verdict if there is one, and stop listening for the tab closing. */
  private closeDay(): void {
    this.endDay?.();
    if (this.atClose) window.removeEventListener('pagehide', this.atClose);
    this.atClose = null;
  }

  private renderResult(): void {
    const s = this.run.state;
    const r = s.result;
    if (!r) return;
    this.putOnRecord();
    const career = loadSlot(this.seat.path);
    if (this.stamp) {
      this.stamp = false;
      this.save();
      // Stamped on the file as it goes on the record.
      sfx('shot.stamp', { delay: 1.6 });
    }
    // The result's sting, once (not on every page turn), with the gallery stirring after a verdict in court.
    if (!this.stung) {
      this.stung = true;
      sting(`music.verdict.${r.outcome}`);
      // Anonymous play counts (game/ui/analytics.ts): a case played to its result, once per screen.
      track('case_finished', { won: r.outcome === 'win', outcome: r.outcome, via: r.via, quick: this.quick === true });
    }
    // The case of the day is finished once no appeal is left to decide: its first finish goes in the day's log.
    if (this.daily && !this.dailyNote && !this.run.canAppeal()) this.dailyNote = this.daily.finish(r.outcome, r.points);
    const kept = onRecord(career, this.c.id);
    const appeal = this.c.court === 'appeal';
    const verdict = s.trial?.verdict;

    // The courtroom stays behind a trial's result, held on the judge (the
    // whole panel for an appeal's decision).
    let backdrop: HTMLElement | null = null;
    if (r.via === 'trial' && s.trial) {
      if (!this.stage) {
        this.stage = new CourtStage(this.c, { onShow: () => {}, onIdle: () => {}, lift: () => (window.innerHeight > window.innerWidth * 1.1 ? 0.45 : 0), gap: () => trialGap(this.page) });
      }
      this.stage.hold(appeal ? 'panel' : 'judge', this.run.trial);
      backdrop = this.stage.el;
      // The gallery answers the verdict and the clerk adjourns, once.
      if (!this.reacted && verdict) {
        this.reacted = true;
        this.stage.verdictSounds(verdict);
      }
    }

    // ---- page 1: the verdict ----
    const kicker =
      r.via === 'deal' ? 'The deal' : r.via === 'withdrawn' ? 'Withdrawn' : r.via === 'appeal' ? 'Court of Appeal · appeal allowed' : appeal ? `Court of Appeal · ${this.name(this.c.judge.id)} presiding` : verdict?.jury ? 'Verdict · the jury' : `Verdict · ${this.name(this.c.judge.id)}`;
    const recordNote = this.daily ? DAILY_NOTE : this.quick ? QUICK_NOTE : this.counted ? 'Added to your record. Stage totals decide promotions.' : `Practice run: your record keeps your first result (${(kept?.label ?? 'earlier').replace(/[.!]$/, '')}).`;
    const why = r.via === 'trial' && verdict && s.trial ? whyWords(this.c, verdict, s.trial.proof) : null;
    const first = el(
      'div',
      { class: 'verdict__page verdict__page--0' },
      el('p', { class: 'kicker' }, kicker),
      el('p', { class: `stamp stamp--${r.outcome}${r.label.length > 22 ? ' stamp--long' : ''}` }, r.label.replace(/[.!]$/, '')),
      this.pointsScale(r.outcome, r.via, r.points),
      // Why a withdrawal paid less (Kelbo's choice, playtest round 2, finding 27).
      r.withdrawal === 'unexamined'
        ? el('p', { class: 'verdict__note' }, 'The charge went back before the file was looked into, so it counts for a quarter of a partial result.')
        : r.withdrawal === 'provable'
          ? el('p', { class: 'verdict__note' }, 'What you found could have proved it, so withdrawing counts for a quarter of a partial result. Withdrawing pays in full when the evidence can’t carry the charge.')
          : null,
      why ? el('p', { class: 'verdict__note verdict__why' }, why) : null,
      el('p', { class: 'verdict__note' }, recordNote),
      ...this.dailyLines(),
      this.appealCard(),
    );

    // ---- page 2: how it landed, and the memento ----
    const bar = threshold(this.c);
    const meters = verdict
      ? el(
          'div',
          { class: 'verdict__issues' },
          ...this.c.issues.map((i) => {
            // Round down, so a 74.6 shows as 74 and never reads "75, not proved".
            const p = Math.floor(s.trial?.proof[i.id] ?? 0);
            const proved = verdict.proved[i.id] ?? p >= bar;
            const words = appeal ? (proved ? 'accepted' : 'not accepted') : proved ? 'proved' : 'not proved';
            return el(
              'div',
              { class: `issue${proved ? ' issue--proved' : ' issue--doubt'}` },
              el('div', { class: 'issue__top' }, el('span', { class: 'issue__name' }, i.name), el('span', { class: 'issue__val' }, `${p} · ${words}`)),
              el(
                'div',
                { class: 'meter meter--strip', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(p), 'aria-label': `${i.name}: ${p} of the ${bar} needed, ${words}` },
                el('span', { class: 'meter__fill', style: `width:${p}%` }),
                el('span', { class: 'meter__bar', style: `left:${bar}%` }),
              ),
            );
          }),
        )
      : el('p', { class: 'verdict__note' }, r.via === 'deal' ? 'No trial: the case ended with the deal, so the issues were never decided.' : 'No trial: the charge was withdrawn before court.');
    const second = el(
      'div',
      { class: 'verdict__page verdict__page--1' },
      el('p', { class: 'kicker' }, appeal ? 'How the grounds landed' : 'How the issues landed'),
      meters,
      this.juryVotes(),
      this.benchVotes(),
      // A quick case has no office to keep a memento in.
      this.quick ? null : el('p', { class: 'kicker' }, 'For the office'),
      this.quick ? null : el('div', { class: 'memento' }, el('b', {}, this.c.memento.name), el('span', {}, this.c.memento.description)),
    );

    // ---- page 3: what they said ----
    const ids = [...outcomeScene(this.c, r.outcome, r.via, r.via === 'trial' && !!verdict?.jury?.hung, r.withdrawal), ...this.run.recallLines('result')];
    const third = el(
      'div',
      { class: 'verdict__page verdict__page--2' },
      el('p', { class: 'kicker' }, 'What they said'),
      ids.length
        ? el(
            'ol',
            { class: 'verdict__talk' },
            ...ids.map((id) => {
              const { speaker, text, who } = this.lineText(id);
              return el('li', {}, el('b', {}, `${speaker}: `), text, voiceButton(id, who, this.c.counsel.player));
            }),
          )
        : el('p', { class: 'verdict__note' }, 'Nobody had much to say.'),
    );

    // ---- page 4: what you missed (playtest round 1, finding 9) ----
    // Part of the way through after a loss; a button after a win or partial.
    const missed = r.via === 'trial' && s.trial ? debrief(this.c, s) : null;
    const loss = !!missed && r.outcome === 'loss';
    // After a won case, once a visit, the Support link says why (game/ui/support-lines.ts).
    const winLine = r.outcome === 'win' && takeWinLine();
    const fourth = missed ? this.debriefPage(missed) : null;

    // ---- the panel, its pages and buttons ----
    const panel = el('section', { class: 'verdict glass', 'aria-label': 'The result' });
    const nav = el('div', { class: 'verdict__nav' });
    const go = (page: number) => {
      this.resultPage = page;
      sfx('shot.page');
      draw();
      (panel.querySelector('.verdict__nav button') as HTMLElement | null)?.focus({ preventScroll: true });
      panel.scrollTop = 0;
    };
    // Leaving with an appeal still open closes the day on the verdict as it stands.
    const closeDay = () => {
      if (this.daily && !this.dailyNote) this.dailyNote = this.daily.finish(r.outcome, r.points);
    };
    // The same from the ‹ at the top, or when the tab is closed on the verdict (studio playtest, 25 December 2026).
    if (this.daily && !this.atClose) {
      this.atClose = () => this.endDay?.();
      window.addEventListener('pagehide', this.atClose);
    }
    this.endDay = closeDay;
    const leave = (go: () => void) => {
      this.closeDay();
      this.stage?.close();
      this.stage = null;
      go();
    };
    const quit = () => leave(this.onQuit);
    const again = async () => {
      // The appeal is still open: starting again accepts the verdict, so ask, as the docket does.
      if (this.counted && this.run.canAppeal() && !(await ask({ title: 'Accept this verdict?', text: `You haven't decided whether to appeal ${this.c.title}. Playing it again accepts the verdict.`, yes: 'Play again' }))) return;
      this.closeDay();
      this.stage?.close();
      this.stage = null;
      if (!this.quick) clearRun(this.seat.path);
      const fresh = new PlayScreen(this.root, this.c, this.onQuit, true, this.memory ?? this.run.state.memory, { ...this.seat, quick: this.quick, ...(this.daily ? { daily: this.daily } : {}) });
      void fresh;
    };
    const draw = () => {
      const page = this.resultPage;
      panel.dataset.page = String(page);
      // After a loss the pages run verdict, landed, said, missed; otherwise
      // "What you missed" (page 3) is an extra a button opens from page 2.
      const last = loss ? 3 : 2;
      const back = this.button('‹ Back', () => go(page - 1), 'btn btn--set only-narrow');
      const next = this.button(page === 0 ? 'How it landed ›' : page === 1 ? 'What they said ›' : 'What you missed ›', () => go(page + 1), 'btn btn--primary only-narrow');
      const toMissed = loss && page === 2;
      const wideToggle = this.button(toMissed ? 'What you missed ›' : page >= 2 ? '‹ The verdict' : 'What they said ›', () => go(toMissed ? 3 : page >= 2 ? 0 : 2), 'btn btn--set only-wide');
      const optional = missed && !loss && page === 2 ? this.button('What you missed', () => go(3), 'btn btn--set') : null;
      // A case outside any career ends with a way into one; a first-timer's main button is that.
      const door = this.quick ? this.seat.career : undefined;
      const career = door ? this.button(door.label, () => leave(door.go), door.first ? 'btn btn--primary' : 'btn btn--set') : null;
      const home = this.button(this.quick ? 'Back to the start' : 'Back to your docket', quit, door?.first ? 'btn btn--set' : 'btn btn--primary');
      const replay = this.button('Play again', again, 'btn btn--set');
      const feedback = this.button('Feedback on this case', () => openFeedback(`${this.c.title} (${this.c.id}) · ${step}`), 'btn btn--quiet btn--small verdict__feedback');
      const homeHere = page === 3 || (page === 2 && !loss);
      // On a phone: page by page, the way home on the last page. On a PC: always there.
      nav.replaceChildren(
        el('div', { class: 'verdict__dots only-narrow', 'aria-hidden': 'true' }, ...Array.from({ length: last + 1 }, (_, i) => el('i', { class: i === page ? 'on' : '' }))),
        el(
          'div',
          { class: 'verdict__buttons' },
          page > 0 ? back : null,
          page < last ? next : null,
          wideToggle,
          optional,
          el('span', { class: homeHere ? 'verdict__home' : 'verdict__home only-wide' }, door?.first ? career : home, door?.first ? home : career, replay, feedback),
        ),
        // A quiet link to the studio's tip page, where the way home is (Kelbo asked for
        // one on every game's end screen, 8 December 2026). It opens in a new tab.
        winLine
          ? whySupport('win', homeHere ? 'verdict__support' : 'verdict__support only-wide', 'Support Longlight')
          : ON_ITCH
            ? ''
            : el('a', { class: homeHere ? 'verdict__support' : 'verdict__support only-wide', href: SUPPORT_URL, target: '_blank', rel: 'noopener' }, 'Support Longlight'),
      );
    };
    // Larger text can push a page (the appeal card, the debrief) past the
    // panel: it scrolls, and says so (playtest round 2, finding 29).
    const more = el('p', { class: 'moves__more verdict__more', 'aria-hidden': 'true' }, 'More below ↓');
    const pages = el('div', { class: 'verdict__pages' }, first, second, third, fourth, more);
    const hint = () => pages.classList.toggle('moves__scroll--more', pages.scrollHeight - pages.scrollTop - pages.clientHeight > 4);
    pages.addEventListener('scroll', hint, { passive: true });
    new MutationObserver(() => requestAnimationFrame(hint)).observe(panel, { attributes: true, attributeFilter: ['data-page'], childList: true, subtree: true });
    panel.append(pages, nav);
    draw();
    requestAnimationFrame(hint);

    const step = r.via === 'trial' ? (appeal ? 'Decision' : 'Verdict') : 'Result';
    const page = el(
      'div',
      { class: 'screen screen--set result-screen' },
      backdrop,
      this.hud(step, null),
      el('div', { class: 'set__window', 'aria-hidden': 'true' }),
      panel,
    );
    this.root.replaceChildren(page);
  }

  /** The "What you missed" page: the mentor's short debrief (game/rules/debrief.ts). */
  private debriefPage(d: Debrief): HTMLElement {
    // Each list shows its first few; the rest open from "Show N more" (playtest round 2, finding 24).
    const section = (title: string, items: (string | Node)[][], extra: (string | Node)[][], tail?: string) => {
      if (!items.length && !tail) return [];
      const list = el('ul', { class: 'debrief__list' }, ...items.map((parts) => el('li', {}, ...parts)));
      if (extra.length) {
        const more = el('button', { class: 'debrief__more', type: 'button', 'aria-expanded': 'false' }, `Show ${extra.length} more`);
        const li = el('li', {}, more);
        more.addEventListener('click', () => {
          li.replaceWith(...extra.map((parts) => el('li', {}, ...parts)));
          (list.lastElementChild as HTMLElement | null)?.scrollIntoView({ block: 'nearest' });
        });
        list.append(li);
      }
      if (tail) list.append(el('li', { class: 'debrief__tail' }, tail));
      return [el('h3', { class: 'debrief__h' }, title), list];
    };
    const arg = (a: Debrief['arguments'][number]) => [el('b', {}, a.point.label), el('span', { class: 'debrief__why' }, `Needed ${a.missing.map((n) => this.needName(n)).join('; ')}`)];
    const imp = (m: Debrief['impeachments'][number]) => [
      el('b', {}, `${this.name(m.witness)}: ${m.line.topic}`),
      el('span', { class: 'debrief__why' }, m.found ? 'You had what it needs; it was never put to them.' : "It needed something you didn't find."),
    ];
    const unseen = d.unseen ? `${d.unseen === 1 ? 'One more lead' : `${d.unseen} more leads`} would have opened up from things you didn't find.` : undefined;
    const page = el(
      'div',
      { class: 'verdict__page verdict__page--3 debrief' },
      el('p', { class: 'kicker' }, 'What you missed'),
      el('p', { class: 'verdict__note' }, isEmpty(d) ? 'A clean run: nothing that mattered was left on the table.' : 'A few things to look at before the next one.'),
      ...section(d.leads.length ? 'Leads you never followed' : 'Leads', d.leads.map((l) => [l.label]), d.extra.leads.map((l) => [l.label]), unseen),
      ...section(this.c.court === 'appeal' ? 'Submissions the record never supported' : 'Arguments that never got on the record', d.arguments.map(arg), d.extra.arguments.map(arg)),
      ...section('Impeachments you never used', d.impeachments.map(imp), d.extra.impeachments.map(imp)),
    );
    return page;
  }

  /** How each justice voted, and who dissented. */
  private benchVotes(): HTMLElement | null {
    const v = this.run.state.trial?.verdict?.panel;
    const justices = this.c.panel?.justices;
    if (!v || !justices) return null;
    return el(
      'div',
      {},
      el('p', { class: 'kicker' }, v.dissent ? 'A split court' : 'A unanimous court'),
      el(
        'ul',
        { class: 'plain' },
        ...justices.map((j) => el('li', {}, `${this.name(j.id)}: ${v.votes[j.id] === 'allow' ? 'would allow the appeal' : 'would dismiss the appeal'}${v.dissent === j.id ? ' (dissenting)' : ''}`)),
      ),
    );
  }

  /** How each bloc of the jury voted. */
  private juryVotes(): HTMLElement | null {
    const v = this.run.state.trial?.verdict?.jury;
    const blocs = this.c.jury?.blocs;
    if (!v || !blocs) return null;
    const WORD = { guilty: 'guilty', lesser: 'the lesser offence', 'not-guilty': 'not guilty' } as const;
    return el(
      'div',
      {},
      el('p', { class: 'kicker' }, v.hung ? 'The jury could not agree' : 'The jury'),
      el('ul', { class: 'plain' }, ...blocs.map((b) => el('li', {}, `${b.label} (${b.size}): ${WORD[v.votes[b.id] ?? 'not-guilty']}`))),
    );
  }

  // ---- Appeal ------------------------------------------------------------------

  private recordEntry(): RecordEntry {
    const r = this.run.state.result;
    if (!r) throw new Error('No result yet');
    const court = this.run.courtNote();
    return { caseId: this.c.id, title: this.c.title, outcome: r.outcome, label: r.label, via: r.via, points: r.points, memento: this.c.memento.name, ...(court ? { court } : {}) };
  }

  /** On the result screen: the way into an appeal, or how the appeal went. */
  /** The case of the day's lines on the verdict page: the streak, the rank and a Share button. */
  private dailyLines(): (HTMLElement | null)[] {
    if (!this.daily) return [];
    const note = this.dailyNote;
    if (!note) return [el('p', { class: 'verdict__note' }, 'Today’s case is finished once the appeal is decided, or you accept the verdict.')];
    const status = el('span', { class: 'verdict__shared', role: 'status' });
    const share = this.button('Share today’s result', () => {
      void shareWords(note.share).then((how) => {
        status.textContent = how === 'copied' ? 'Copied. Paste it wherever you like.' : how === 'failed' ? 'This browser won’t let the game copy or share.' : '';
      });
    }, 'btn btn--set btn--small');
    return [...note.lines.map((l) => el('p', { class: 'verdict__note' }, l)), el('p', { class: 'verdict__share' }, share, status)];
  }

  private appealCard(): HTMLElement | null {
    const heard = this.run.state.appeal;
    if (heard && heard.grounds.length === 0) return null; // the verdict was accepted
    if (heard) {
      return el(
        'section',
        { class: `card result result--${heard.allowed ? 'win' : 'loss'}` },
        el('p', { class: 'kicker' }, 'Court of Appeal'),
        el('h3', {}, heard.allowed ? 'Appeal allowed' : 'Appeal dismissed'),
        el('p', {}, heard.reasons),
      );
    }
    if (!this.run.canAppeal()) return null;
    const errors = this.run.appealGrounds().filter((g) => g.id.startsWith('error-')).length;
    return el(
      'section',
      { class: 'card' },
      el('p', { class: 'kicker' }, 'Appeal'),
      el('h3', {}, 'Take it to the Court of Appeal?'),
      el('p', {}, errors ? `The trial judge may have made a mistake that hurt ${isCrown(this.c) ? 'the Crown’s case' : 'your client'}. ` : 'You can appeal, though the judge made no clear mistake. '),
      el('p', { class: 'muted' }, `A win on appeal is worth ${Math.round(T.outcomeWeight.appealWin * 100)}% of a trial win. Each case can be appealed once.`),
      this.button('Consider an appeal', () => this.renderAppeal(), 'btn btn--primary'),
      this.button('Accept the verdict', () => {
        // Closing the door on an appeal: finish with the loss as it stands.
        this.run.state.appeal = { grounds: [], chance: 0, allowed: false, reasons: 'You accepted the verdict and did not appeal.' };
        this.save();
        this.render();
      }, 'btn btn--quiet'),
    );
  }

  private renderAppeal(): void {
    this.stage?.close();
    this.stage = null;
    // Writing the appeal at your desk, like the rest of the prep (playtest round 2, finding 33: it was a plain white page).
    setScene({ room: 'office', shot: 'laptop', ...this.seat, tallFocus: 0.17, wideFocus: 0.32 });
    const grounds = this.run.appealGrounds();
    const picked = new Set<string>();
    const max = T.appeal.maxGrounds;
    const file = this.button('File the appeal', () => {
      this.run.appeal([...picked]);
      if (this.counted) {
        const career = loadSlot(this.seat.path);
        updateRecord(career, this.recordEntry());
        saveCareer(career, false);
      }
      this.save();
      this.render();
    }, 'btn btn--primary');
    file.disabled = true;
    const items = grounds.map((g) => {
      const box = el('input', { type: 'checkbox', value: g.id }) as HTMLInputElement;
      const label = el('label', { class: 'choice ground' }, box, el('span', {}, el('b', {}, g.title), el('span', { class: 'ground__detail' }, g.detail)));
      box.addEventListener('change', () => {
        if (box.checked && picked.size >= max) {
          box.checked = false;
          return;
        }
        if (box.checked) picked.add(g.id);
        else picked.delete(g.id);
        label.classList.toggle('choice--on', box.checked);
        file.disabled = picked.size === 0;
      });
      return label;
    });
    const page = el(
      'div',
      { class: 'screen screen--set appeal-screen' },
      this.hud('Appeal', null),
      el('div', { class: 'set__window', 'aria-hidden': 'true' }),
      el(
        'section',
        { class: 'glass set__panel appeal-panel', 'aria-label': 'Grounds of appeal' },
        el('p', { class: 'kicker' }, 'Grounds of appeal'),
        el('p', { class: 'appeal-panel__intro' }, `Pick up to ${max}. Three judges ask one question: without the mistake, would the verdict have been different? Weak grounds waste the panel's time and count against you.`),
        el('div', { class: 'appeal-panel__list' }, ...items),
      ),
      el('div', { class: 'glass sheet' }, file, this.button('Back to the result', () => this.render(), 'btn btn--set')),
    );
    this.root.replaceChildren(page);
  }
}

/**
 * How far to lift the shot on a tall screen so its subject sits in the
 * middle of the gap between the panels (the set's window), not behind the
 * issue strip (playtest round 1). The camera puts its subject at
 * (1 - lift) / 2 of the screen's height from the top. Wide screens: 0.
 */
export function gapLift(page: HTMLElement | undefined | null, fallback: number): number {
  const h = window.innerHeight;
  if (!(h > window.innerWidth * 1.1)) return 0;
  const gap = page?.querySelector('.set__window')?.getBoundingClientRect();
  if (!gap || gap.height < 40) return fallback;
  // The subject is a person's head and shoulders: aim a little above the middle.
  const y = gap.top + gap.height * 0.45;
  return Math.min(0.6, Math.max(0, 1 - (2 * y) / h));
}

/** The band of the trial screen the courtroom shows through: below the
 *  top panels (the case bar, the issues strip and its buttons) and above
 *  the lowest-reaching bottom panel (the subtitles, the moves or an open
 *  drawer). On a wide screen those sit side by side, so the gap ends at
 *  whichever starts highest. Null when the trial isn't showing. */
export function trialGap(page: HTMLElement | undefined | null): { top: number; bottom: number } | null {
  if (!page?.isConnected) return null;
  const shown = (sel: string) =>
    [...page.querySelectorAll<HTMLElement>(sel)].filter((e) => !e.hidden).map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0 && r.width > 0);
  const tops = shown(':scope > .hud, :scope > .trial__top');
  const bottoms = shown(':scope > .say, :scope > .moves, :scope > .drawer');
  const top = Math.max(0, ...tops.map((r) => r.bottom));
  // The verdict's panel leaves a low gap: the judge's chest may go behind it, so the whole face shows above.
  const verdict = shown(':scope > .verdict').map((r) => r.top + window.innerHeight * 0.12);
  const bottom = Math.min(window.innerHeight, ...bottoms.map((r) => r.top), ...verdict);
  return bottom > top ? { top, bottom } : null;
}

/** A move's cost on its button: "1 action", "3 actions". */
/** A press's chance to land, in words with rough odds: "Good chance to land (about 7 in 10)". */
export function pressWords(chance: number): string {
  if (chance >= 1) return "Sure to land: they've broken";
  const word = chance < 0.7 ? 'Fair chance to land' : chance < 0.85 ? 'Good chance to land' : 'Very likely to land';
  return `${word} (about ${Math.min(9, Math.round(chance * 10))} in 10)`;
}

function cost(n: number): string {
  return plural(n, 'action', 'actions');
}
