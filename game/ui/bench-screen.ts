// One sitting from the bench (docs/BENCH.md): the motions, the trial with
// the player's rulings and step-ins, the findings, the jury charge or the
// Court of Appeal vote, and the result with the appeal. The same glass
// panels as a lawyer's case (docs/MENUS.md), over the courtroom
// (game/ui/court-stage.ts) once the trial opens. The rules underneath are
// game/rules/bench.ts; this file only shows them and passes the player's
// calls on.

import { announce } from './announce.ts';
import { AGREED, BURDEN, asksReason, pendingRuling, type BenchSitting, type Finding, type BookPage, type Submission } from '../rules/bench.ts';
import benchScenes from '../../cases/career/bench-scenes.json';
import { COURTS } from '../rules/benchcareer.ts';
import { WRONG, type InstructionId } from '../rules/charge.ts';
import { GROUND_HELP, GROUND_LABEL } from '../rules/stock.ts';
import { TUNING } from '../rules/tuning.ts';
import { threshold } from '../rules/verdict.ts';
import { BENCH_SPEAKER, rightRulingReason, rulingReasonText, type Choice, type Trial, type TrialEvent } from '../rules/trial.ts';
import type { CaseFile, Ground, Party } from '../rules/types.ts';
import type { Strength } from '../rules/appeal.ts';
import { adrift, arrive, el, fadeIn, keepFocus } from './dom.ts';
import { gameMenuButton } from './game-menu.ts';
import { numbered } from './keys.ts';
import { roleOf } from './roles.ts';
import { CourtStage } from './court-stage.ts';
import { backdrop, proofRow, STANDING_WORD, times, votesView } from './chambers.ts';
import { quoted } from '../rules/appeal.ts';
import { gapLift, trialGap } from './play.ts';
import { setScene } from './scene.ts';
import { playInTurn, playTake } from '../voice/player.ts';
import { ASK_TEXT, appealKey, appealResult, askKey, benchSide, voteKeys } from '../voice/extras.ts';

export interface BenchScreenOptions {
  sitting: BenchSitting;
  /** "Provincial Court", for the top bar. */
  court: string;
  /** After every call the player makes: save the sitting in progress. */
  onSave: (s: BenchSitting) => void;
  /** The sitting is over (once): put it on the bench record. */
  onFinish: (s: BenchSitting) => void;
  /** Back to chambers. */
  onQuit: () => void;
}

const STRENGTH_WORD: Record<Strength, string> = {
  decisive: 'Decisive: it could have changed the result',
  material: 'Material: it mattered, but may not have changed the result',
  slight: 'Slight: it barely mattered',
  none: 'No real error',
};

/** A line from the bench's scenes (cases/career/bench-scenes.json): who says it, and what. */
function sceneLine(id: string | undefined): { speaker: string; text: string } | null {
  const l = id ? (benchScenes.lines as { id: string; speaker: string; text: string }[]).find((x) => x.id === id) : undefined;
  return l ? { speaker: l.speaker, text: l.text } : null;
}

/** A quoted line, with who said it (the result page's word from the appeal court or the player's own court). */
function quote(line: { speaker: string; text: string } | null, lead: string): HTMLElement | null {
  if (!line) return null;
  return el('figure', { class: 'bench-quote' }, el('blockquote', {}, `“${line.text}”`), el('figcaption', {}, `${line.speaker}${lead}`));
}

/** Counsel's name for a side, as the bench calls them. */
export function counselName(c: CaseFile, party: Party, panel = false): string {
  if (panel) return party === 'claim' ? 'Counsel for the appellant' : 'Counsel for the respondent';
  if (party === 'claim') return c.kind === 'criminal' ? 'Crown counsel' : 'The plaintiff’s counsel';
  return c.kind === 'criminal' ? 'Defence counsel' : 'The defendant’s counsel';
}

type Draft = Record<string, { proved: boolean | null; reasons: string[] }>;

export class BenchScreen {
  private s: BenchSitting;
  private root: HTMLElement;
  private opts: BenchScreenOptions;
  private stage: CourtStage | null = null;
  private ui: { page: HTMLElement; sub: HTMLElement; say: HTMLElement; moves: HTMLElement; drawer: HTMLElement; tools: HTMLElement } | null = null;
  private shown: TrialEvent | null = null;
  /** The line that last eased in (drawing it again doesn't). */
  private faded: TrialEvent | null = null;
  private drawer: 'book' | 'log' | null = null;
  /** The verdict phase's page is open (findings, charge or vote), and what's ticked so far. */
  private deciding = false;
  /** The result has been read out (it reads once, however often the page draws). */
  private resultSaid = false;
  /** The step-in moment counsel last asked aloud (so a redraw doesn't ask again). */
  private asked: string | null = null;
  private draft: Draft = {};
  private charge = new Set<InstructionId>();
  /** The charge page has opened (it starts from the model charge, once). */
  private chargeStarted = false;
  /** The trial's verdict is playing in court before the result page. */
  private holdTrial = false;
  /** Sustained or overruled, picked; the reason comes next (cases that ask for one: `asksReason`). */
  private ruleCall: boolean | null = null;
  private finished = false;

  constructor(root: HTMLElement, opts: BenchScreenOptions) {
    this.root = root;
    this.opts = opts;
    this.s = opts.sitting;
    this.finished = this.s.state.stage === 'done';
    this.render();
  }

  private get c(): CaseFile {
    return this.s.c;
  }

  private get panel(): boolean {
    return this.c.verdictBy === 'panel';
  }

  private name(id: string): string {
    if (id === BENCH_SPEAKER) return this.panel ? 'You (presiding)' : 'You';
    if (id === this.c.counsel.player) return counselName(this.c, this.c.playerParty, this.panel);
    return this.c.cast.find((m) => m.id === id)?.name ?? id;
  }

  private button(label: string, onClick: () => void, cls = 'btn', extra: Record<string, string | boolean | undefined> = {}): HTMLButtonElement {
    const b = el('button', { class: cls, type: 'button', ...extra }, label);
    b.addEventListener('click', onClick);
    return b;
  }

  private quit(): void {
    this.stage?.close();
    this.stage = null;
    this.opts.onQuit();
  }

  private hud(sub: string): HTMLElement {
    const back = el('button', { class: 'hud__back', type: 'button', 'aria-label': 'Back to chambers' }, '‹');
    back.addEventListener('click', () => this.quit());
    const menu = gameMenuButton({
      where: () => [this.c.title, this.root.querySelector('.hud__sub')?.textContent || sub].filter(Boolean).join(' · '),
      help: ['Counsel argue and you rule. When they stop, pick your call.', 'Bench book lists what is in evidence, by issue; Log has every line so far.', 'At the end you decide each issue and give your reasons. The Court of Appeal reads them.'],
      leave: { label: 'Back to chambers', note: 'Your place is kept as you play.', go: () => this.quit() },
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
      el('div', { class: 'hud__title' }, el('h1', { class: 'hud__name' }, this.c.title), el('span', { class: 'hud__sub' }, sub)),
      el('span', { class: 'hud__pill' }, this.opts.court),
      menu,
    );
  }

  render(): void {
    keepFocus(this.root, () => this.redraw());
    // The move just made is gone and its lines are playing: the keyboard goes to Next.
    if (adrift() && this.stage?.busy) this.root.querySelector<HTMLElement>('.say__next')?.focus({ preventScroll: true });
  }

  private redraw(): void {
    const st = this.s.state;
    if (st.stage === 'done') {
      if (!this.finished) this.opts.onFinish(this.s);
      this.finished = true;
    } else this.opts.onSave(this.s);
    const trial = st.stage === 'trial' || this.holdTrial;
    if (st.stage === 'motions') this.renderMotions();
    else if (trial && this.deciding) this.renderDecision();
    else if (trial) this.renderTrial();
    else this.renderResult();
    arrive(this.root.firstElementChild, `bench:${st.stage}:${this.deciding}`);
  }

  // ---- Motions ------------------------------------------------------------------

  private renderMotions(): void {
    setScene(null);
    const c = this.c;
    const motions = this.s.state.motions;
    const name = (id: string) => c.cast.find((m) => m.id === id)?.name ?? id;
    const file = el(
      'section',
      { class: 'casefile', 'aria-label': 'The file' },
      el('p', { class: 'kicker' }, 'The file'),
      el('h2', { class: 'casefile__charge' }, c.intake.charge),
      el('p', { class: 'casefile__summary' }, c.intake.summary),
      el(
        'dl',
        { class: 'casefile__facts' },
        el('dt', {}, counselName(c, c.playerParty === 'claim' ? 'defence' : 'claim')),
        el('dd', {}, name(c.counsel.opponent)),
        el('dt', {}, counselName(c, c.playerParty)),
        el('dd', {}, `Counsel in your old chair (a ${this.s.state.chair})`),
        el('dt', {}, 'Decided by'),
        el('dd', {}, c.verdictBy === 'jury' ? 'A jury, on your charge' : c.verdictBy === 'panel' ? 'The court of three, you presiding' : 'You, judge alone'),
        el('dt', {}, 'Difficulty'),
        el('dd', {}, `${c.difficulty} of 5`),
      ),
    );
    const cards = motions.map((m) => {
      const ruled = m.granted !== undefined;
      const items = [
        ...m.held.map((id) => el('li', { class: 'bench-basis bench-basis--held' }, el('span', { 'aria-hidden': 'true' }, '✓ '), el('span', { class: 'sr-only' }, 'Shown: '), factText(c, id, true))),
        ...m.missing.map((id) => el('li', { class: 'bench-basis bench-basis--gap' }, el('span', { 'aria-hidden': 'true' }, '✗ '), el('span', { class: 'sr-only' }, 'Not shown: '), `Nothing before the court on this: ${factText(c, id, false)}`)),
      ];
      return el(
        'article',
        { class: 'bench-motion' },
        el('p', { class: 'kicker' }, `${counselName(c, m.party)} moves`),
        el('h3', { class: 'bench-motion__label' }, m.label),
        el('p', { class: 'bench-motion__arg' }, m.argument),
        el('p', { class: 'board__intro' }, 'What counsel can point to:'),
        el('ul', { class: 'bench-basis__list' }, ...items),
        ruled
          ? el('p', { class: 'bench-motion__ruled' }, m.granted ? 'Granted.' : 'Denied.')
          : el(
              'div',
              { class: 'bench-motion__calls' },
              this.button('Grant', () => {
                this.s.ruleMotion(m.id, true);
                this.render();
              }, 'btn btn--primary'),
              this.button('Deny', () => {
                this.s.ruleMotion(m.id, false);
                this.render();
              }),
            ),
      );
    });
    const left = this.s.unruled().length;
    const open = this.button(left ? `Rule on ${left === 1 ? 'the motion' : `${left} motions`} first` : this.panel ? 'Open the hearing' : 'Open the trial', () => {
      this.s.startTrial();
      this.render();
    }, 'btn btn--primary', { disabled: left > 0 });
    const body = el(
      'div',
      { class: 'board__content' },
      file,
      el('h2', { class: 'chambers__h' }, motions.length ? 'Pretrial motions' : 'No pretrial motions'),
      motions.length ? el('p', { class: 'board__intro' }, 'Grant a motion when counsel can show what it needs; deny it when they can’t. A wrong call either way can be appealed.') : el('p', { class: 'board__intro' }, 'Neither side brings a motion. The trial can open.'),
      ...cards,
    );
    numbered(body.querySelectorAll('.bench-motion__calls .btn'));
    // Ruling on one motion redraws the page: stay where the player was reading.
    const at = this.root.querySelector('.bench .board__content')?.scrollTop ?? 0;
    this.root.replaceChildren(
      el(
        'div',
        { class: 'screen screen--set play bench' },
        backdrop(),
        this.hud(this.panel ? 'Before the hearing' : 'Pretrial motions'),
        el('section', { class: 'glass set__panel board-panel bench__panel', 'aria-label': 'Pretrial' }, body, el('div', { class: 'moves__foot' }, open)),
      ),
    );
    body.scrollTop = at;
    window.scrollTo(0, 0);
  }

  // ---- The trial ------------------------------------------------------------------

  private renderTrial(): void {
    const t = this.s.trial;
    if (!this.ui || !this.ui.page.isConnected) this.buildTrial(t);
    const ui = this.ui!;
    ui.sub.textContent = this.trialStep(t);
    this.drawTools();
    this.stage?.follow(t);
    this.drawMoves(t);
    if (this.drawer) this.drawDrawer(t);
  }

  private buildTrial(t: Trial): void {
    setScene(null);
    if (!this.stage) {
      this.stage = new CourtStage(this.c, {
        onShow: (e) => {
          this.shown = e;
          this.drawSay();
        },
        onIdle: () => {
          this.drawSay();
          this.drawMoves(this.s.trial);
        },
        lift: () => gapLift(this.ui?.page, 0.5),
        gap: () => trialGap(this.ui?.page),
        bench: true,
      });
      // Picked up again: start from the last line (the rest is in the log).
      const log = t.state.log;
      let from = 0;
      for (let i = log.length - 1; i >= 0 && log.length > 3; i--) if (log[i]?.kind === 'line') { from = i; break; }
      this.stage.begin(t, from);
    }
    this.shown = null;
    this.drawer = null;
    const hud = this.hud('');
    const ui = {
      page: el('div', { class: 'screen screen--set trial bench-trial' }),
      sub: hud.querySelector('.hud__sub') as HTMLElement,
      say: el('section', { class: 'say say--live glass', 'aria-label': 'In court' }),
      moves: el('section', { class: 'moves glass', 'aria-label': 'Your call' }),
      drawer: el('section', { class: 'drawer glass', hidden: '' }),
      tools: el('div', { class: 'trial__tools' }),
    };
    ui.page.append(this.stage!.el, hud, el('div', { class: 'trial__top' }, ui.tools), el('div', { class: 'set__window', 'aria-hidden': 'true' }), ui.say, ui.moves, ui.drawer);
    ui.page.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape' || !this.drawer) return;
      ev.preventDefault(); // or it would open the game menu too (keys.ts)
      this.openDrawer(null);
    });
    this.ui = ui;
    this.root.replaceChildren(ui.page);
    this.drawSay();
  }

  private trialStep(t: Trial): string {
    const phase = [...t.state.log].reverse().find((e) => e.kind === 'phase')?.text ?? (t.panel ? 'Hearing' : 'Trial');
    return t.state.stand ? `${phase} · ${this.name(t.state.stand)} on the stand` : phase;
  }

  private drawTools(): void {
    const node = this.ui?.tools;
    if (!node) return;
    const tool = (id: 'book' | 'log', label: string) => {
      const b = el('button', { class: `tool glass${this.drawer === id ? ' tool--on' : ''}`, type: 'button', 'aria-expanded': this.drawer === id ? 'true' : 'false', 'data-hotkey': label[0]!.toLowerCase() }, label);
      b.addEventListener('click', () => this.openDrawer(this.drawer === id ? null : id));
      return b;
    };
    node.replaceChildren(tool('book', 'Bench book'), tool('log', 'Log'));
  }

  private openDrawer(which: 'book' | 'log' | null): void {
    this.drawer = which;
    this.drawTools();
    this.drawDrawer(this.s.trial);
    if (which) (this.ui?.drawer.querySelector('.drawer__close') as HTMLElement | null)?.focus();
  }

  /** The drawer: the bench book (what's in evidence, by issue, no numbers) or every line so far. */
  private drawDrawer(t: Trial): void {
    const node = this.ui?.drawer;
    if (!node) return;
    node.hidden = !this.drawer;
    this.ui!.page.classList.toggle('trial--drawer', !!this.drawer);
    if (!this.drawer) {
      node.replaceChildren();
      return;
    }
    const close = el('button', { class: 'drawer__close', type: 'button', 'aria-label': 'Close' }, '×');
    close.addEventListener('click', () => this.openDrawer(null));
    const title = this.drawer === 'book' ? 'Bench book' : 'Everything said';
    const body = el('div', { class: 'drawer__body', tabindex: '0', role: 'group', 'aria-label': title });
    if (this.drawer === 'book') body.append(this.bookView(this.s.book()));
    else {
      body.append(el('div', { class: 'log' }, ...t.state.log.map((e) => this.eventNode(e)).filter((n): n is HTMLElement => !!n)));
      requestAnimationFrame(() => (body.scrollTop = body.scrollHeight));
    }
    node.setAttribute('aria-label', title);
    node.replaceChildren(el('div', { class: 'drawer__head' }, el('h2', { class: 'drawer__title' }, title), close), body);
  }

  /** The bench book: each issue's evidence and the side it helps, with no numbers. */
  private bookView(pages: BookPage[]): HTMLElement {
    return el(
      'div',
      { class: 'bench-book' },
      el('p', { class: 'board__intro' }, 'What is in evidence, by issue, and which side it helps. Struck answers aren’t here: they aren’t evidence.'),
      ...pages.map((p) =>
        el(
          'section',
          { class: 'bench-book__page' },
          el('h3', { class: 'drawer__h' }, p.name),
          el('p', { class: 'bench-book__q' }, p.question),
          p.entries.length
            ? el('ul', { class: 'bench-book__list' }, ...p.entries.map((e) => el('li', {}, el('b', {}, `${e.who}: `), e.label, el('span', { class: 'bench-book__side' }, ` · helps ${this.sideWord(e.helps)}`))))
            : el('p', { class: 'board__empty' }, 'Nothing on this yet.'),
        ),
      ),
    );
  }

  private sideWord(p: Party): string {
    if (this.panel) return p === 'claim' ? 'the appellant' : 'the respondent';
    if (p === 'claim') return this.c.kind === 'criminal' ? 'the Crown' : 'the plaintiff';
    return this.c.kind === 'criminal' ? 'the defence' : 'the defendant';
  }

  private eventNode(e: TrialEvent): HTMLElement | null {
    if (e.kind === 'phase') return el('h3', { class: 'log__phase' }, e.text);
    if (e.kind === 'line') return el('p', { class: `log__line${e.speaker === BENCH_SPEAKER ? ' log__line--me' : ''}` }, el('b', {}, `${this.name(e.speaker ?? '')}: `), e.text);
    if (e.kind === 'verdict') return el('p', { class: 'log__verdict' }, `${this.name(e.speaker ?? '')}: ${e.text}`);
    if (e.kind === 'jury') return el('p', { class: 'log__jury' }, e.text);
    if (e.kind === 'note') return el('p', { class: 'log__note' }, e.text);
    return null;
  }

  private drawSay(): void {
    const node = this.ui?.say;
    if (!node) return;
    const e = this.shown;
    const busy = this.stage?.busy ?? false;
    node.className = `say say--live glass${e ? ` say--${e.kind}` : ''}`;
    if (!e) {
      node.replaceChildren(el('p', { class: 'say__text' }, this.panel ? 'The court is in session. You preside.' : 'The court is in session. You are on the bench.'));
      return;
    }
    const me = e.speaker === BENCH_SPEAKER;
    const plate = e.kind === 'line' || e.kind === 'verdict' ? this.name(e.speaker ?? '') : e.kind === 'jury' ? (this.c.verdictBy === 'panel' ? 'The bench' : 'The jury') : '';
    const text = el('p', { class: 'say__text' }, e.text);
    if (e !== this.faded) {
      fadeIn(text);
      announce(plate ? `${plate}: ${e.text}` : e.text);
    }
    this.faded = e;
    text.addEventListener('click', () => this.stage?.skip());
    const next = this.button('Next ›', () => this.stage?.skip(), 'say__next');
    const skip = this.button(this.s.trial.state.verdict ? 'Skip to the verdict' : 'Skip to my call', () => this.stage?.skipAll(), 'say__tool');
    // Who they are, under the name, on each person's first line (game/ui/roles.ts).
    const log = this.s.trial.state.log;
    const at = log.indexOf(e);
    const first = e.kind === 'line' && !me && at >= 0 && !log.slice(0, at).some((x) => x.kind === 'line' && x.speaker === e.speaker);
    const role = first ? roleOf(this.c, e.speaker ?? '') : '';
    const keyboard = busy && (node.contains(document.activeElement) || adrift());
    node.replaceChildren(
      el('span', { class: `say__name${me ? ' say__name--me' : ''}` }, plate),
      role ? el('p', { class: 'say__role' }, role) : '',
      text,
      busy ? el('div', { class: 'say__bar' }, skip, el('span', { class: 'say__actions' }, next)) : '',
    );
    if (keyboard) next.focus({ preventScroll: true });
  }

  private act(choice: Choice): void {
    this.ruleCall = null;
    this.s.trial.act(choice.action);
    this.s.update();
    if (this.s.state.stage !== 'trial') this.holdTrial = true;
    this.render();
  }

  /** The player's call: a ruling, a moment to step in, or the verdict phase. Hidden while lines play. */
  private drawMoves(t: Trial): void {
    const node = this.ui?.moves;
    if (!node) return;
    const busy = this.stage?.busy ?? false;
    node.hidden = busy;
    const was = this.ui!.page.classList.contains('trial--busy');
    this.ui!.page.classList.toggle('trial--busy', busy);
    if (was !== busy) requestAnimationFrame(() => this.stage?.refit());
    if (busy) return;
    const c = this.c;
    let head = '';
    let note: (HTMLElement | string)[] = [];
    let buttons: HTMLElement[] = [];
    // Every call looks the same: the screen never hints which one is right.
    const calls = (choices: Choice[]) => choices.map((ch) => this.button(ch.label, () => this.act(ch), 'move move--call'));
    switch (t.prompt) {
      case 'ruling': {
        const p = pendingRuling(t)!;
        const g = p.ground as Ground;
        const w = t.state.stand ? this.name(t.state.stand) : 'the witness';
        const item = this.questionTopic(t, p.item);
        const asker = counselName(c, p.asker, this.panel);
        const objector = counselName(c, p.asker === 'claim' ? 'defence' : 'claim', this.panel);
        const help = el('span', { class: 'moves__help' }, `${GROUND_LABEL[g]}: ${GROUND_HELP[g]}`);
        const sustain = this.ruleCall;
        if (sustain !== null) {
          // Step two: the reason for the call (docs/BENCH.md section 3).
          head = `${sustain ? 'Sustained' : 'Overruled'}: your reason`;
          note = ['Say why. A right call for the wrong reason still stands, but costs a little on the score.', help];
          const back = this.button('‹ Change the call', () => {
            this.ruleCall = null;
            this.render();
          }, 'btn btn--quiet');
          buttons = [...t.rulingReasons(sustain).map((r) => this.button(r.text, () => this.act({ action: { type: 'rule', sustain, reason: r.id }, label: r.text, cost: 0 }), 'move move--call')), back];
          break;
        }
        head = `Objection: ${GROUND_LABEL[g]}`;
        note = [`${asker} asks ${w}: ${quoted(item)} (${t.state.exam === 'cross' ? 'cross-examination' : 'direct examination'}). ${objector} objects.`, help];
        // From the middle of the career the judge gives the reason too; before that the ground gives it.
        buttons = asksReason(c)
          ? t.choices().map((ch) =>
              this.button(ch.label, () => {
                this.ruleCall = ch.action.type === 'rule' && ch.action.sustain;
                this.render();
              }, 'move move--call'),
            )
          : calls(t.choices());
        break;
      }
      case 'step-in': {
        const step = t.state.bench!.step!;
        if (step.kind === 'move-on') {
          head = 'Step in?';
          note = [`${counselName(c, step.asker, this.panel)} has a question ready for ${t.state.stand ? this.name(t.state.stand) : 'the witness'}: ${quoted(this.questionTopic(t, step.id))}. Cut it off if it’s going nowhere, or the witness has had enough.`];
        } else if (step.kind === 'recess') {
          head = 'A recess?';
          note = [`${counselName(c, step.party, this.panel)} asks for a short recess for the witness. Each side gets one when a witness is rattled.`];
          this.askAloud(t, step.party, step.allowed ? 'recess' : 'recess2');
        } else if (step.kind === 'warn') {
          head = 'The witness steps down';
          note = ['Warn counsel who keep asking improper questions that nobody objects to. Warning a side that hasn’t can be appealed.'];
        } else {
          const q = c.panel?.questions.find((x) => x.id === step.id);
          const line = q ? c.lines.find((l) => l.id === q.lines[0])?.text : '';
          head = `Your question for ${counselName(c, step.party, true).toLowerCase()}`;
          note = [line ? `“${line}”` : 'A question from the bench.'];
        }
        buttons = calls(t.choices());
        break;
      }
      case 'findings':
      case 'charge':
      case 'vote': {
        head = t.prompt === 'charge' ? 'The evidence is in: charge the jury' : t.prompt === 'vote' ? 'Submissions are over: the court decides' : 'The evidence is in: your verdict';
        note = [t.prompt === 'charge' ? 'Tell the jury the law this trial needs, and nothing it doesn’t.' : t.prompt === 'vote' ? 'Vote on each ground, with a reason from the hearing.' : 'Decide each issue, with a reason from the evidence.'];
        buttons = [
          this.button(t.prompt === 'charge' ? 'Write the charge ›' : t.prompt === 'vote' ? 'Vote ›' : 'Make your findings ›', () => {
            this.deciding = true;
            this.render();
          }, 'btn btn--primary'),
        ];
        break;
      }
      case 'done':
        head = this.panel ? 'The court has decided' : 'The verdict is in';
        buttons = [
          this.button('See how it holds up ›', () => {
            this.holdTrial = false;
            this.render();
          }, 'btn btn--primary'),
        ];
        break;
      default:
        head = 'Counsel carry on';
    }
    node.replaceChildren(
      el('div', { class: 'moves__head' }, el('span', { class: 'moves__prompt' }, head)),
      note.length ? el('p', { class: 'moves__note' }, ...note) : '',
      el('div', { class: 'moves__scroll' }, el('div', { class: 'moves__list bench-calls' }, ...buttons)),
    );
    numbered(buttons);
    (buttons[0] as HTMLElement | undefined)?.focus({ preventScroll: true });
  }

  private questionTopic(t: Trial, id: string): string {
    for (const w of t.c.witnesses) {
      const line = w.direct.find((x) => x.id === id) ?? w.cross.find((x) => x.id === id);
      if (line) return line.topic;
    }
    return 'A question';
  }

  // ---- The verdict phase: findings, the charge, the vote --------------------------

  private renderDecision(): void {
    const t = this.s.trial;
    // the decision is made from the chair: the charge facing the jury
    this.stage?.hold(t.prompt === 'charge' ? 'chair_jury' : 'chair', t);
    const page = el('div', { class: 'screen screen--set trial bench-decide' });
    const body = el('div', { class: 'board__content' });
    let foot: HTMLElement;
    let sub: string;
    if (t.prompt === 'charge') {
      sub = 'The charge to the jury';
      foot = this.chargeForm(body);
    } else {
      sub = this.panel ? 'The vote' : 'Findings and reasons';
      foot = this.findingsForm(body);
    }
    const back = this.button('‹ Back to the courtroom', () => {
      this.deciding = false;
      this.ui = null;
      this.render();
    }, 'btn btn--quiet btn--small');
    page.append(
      ...(this.stage ? [this.stage.el] : []),
      this.hud(sub),
      el('div', { class: 'set__window', 'aria-hidden': 'true' }),
      el('section', { class: 'glass set__panel board-panel bench__panel', 'aria-label': sub }, back, body, el('div', { class: 'moves__foot' }, foot)),
    );
    this.root.replaceChildren(page);
  }

  /** Judge alone, or the Court of Appeal: a finding (or vote) on each issue, with reasons. */
  private findingsForm(body: HTMLElement): HTMLElement {
    const c = this.c;
    const max = TUNING.bench.findings.maxReasons;
    for (const i of c.issues) this.draft[i.id] ??= { proved: null, reasons: [] };
    const yes = this.panel ? 'Accept the ground' : c.kind === 'criminal' ? 'Proved beyond a reasonable doubt' : 'Proved on the balance of probabilities';
    const no = this.panel ? 'Reject it' : 'Not proved';
    const submit = this.button(this.panel ? 'Cast your vote' : 'Deliver the verdict', () => {
      const findings: Finding[] = c.issues.map((i) => ({ issue: i.id, proved: !!this.draft[i.id]?.proved, reasons: [...(this.draft[i.id]?.reasons ?? [])] }));
      this.s.find(findings);
      this.deciding = false;
      this.holdTrial = true;
      this.ui = null;
      this.render();
    }, 'btn btn--primary');
    const ready = (): boolean => c.issues.every((i) => {
      const d = this.draft[i.id];
      return d && d.proved !== null && d.reasons.length >= 1;
    });
    const draw = (): void => {
      submit.disabled = !ready();
      body.replaceChildren(
        el('p', { class: 'board__intro' }, this.panel ? `Accepting any ground is a vote to allow the appeal. Give 1 or ${max} reasons for each vote, from the hearing.` : `For each issue: proved or not, and 1 or ${max} reasons from the evidence. A reason that isn’t evidence can be appealed even when the finding is right.`),
        this.bookToggle(),
        ...c.issues.map((i) => {
          const d = this.draft[i.id]!;
          const options = this.s.reasons(i.id).filter((o) => (d.proved === null ? true : o.id !== (d.proved ? BURDEN : AGREED)));
          const pick = (v: boolean) =>
            this.button(v ? yes : no, () => {
              d.proved = v;
              d.reasons = d.reasons.filter((r) => r !== (v ? BURDEN : AGREED));
              draw();
            }, `move move--pick${d.proved === v ? ' move--on' : ''}`, { 'aria-pressed': d.proved === v ? 'true' : 'false' });
          return el(
            'section',
            { class: 'bench-issue' },
            el('h3', { class: 'bench-issue__name' }, i.name),
            el('p', { class: 'bench-book__q' }, i.question),
            el('div', { class: 'bench-issue__calls' }, pick(true), pick(false)),
            d.proved === null
              ? ''
              : el(
                  'fieldset',
                  { class: 'bench-reasons' },
                  el('legend', {}, `Your reasons (${d.reasons.length} of up to ${max})`),
                  ...options.map((o) => {
                    const on = d.reasons.includes(o.id);
                    return this.button(o.who ? `${o.who}: ${o.label}` : o.label, () => {
                      if (on) d.reasons = d.reasons.filter((r) => r !== o.id);
                      else if (d.reasons.length < max) d.reasons.push(o.id);
                      draw();
                    }, `move move--pick bench-reason${on ? ' move--on' : ''}`, { 'aria-pressed': on ? 'true' : 'false' });
                  }),
                ),
          );
        }),
      );
      numbered(body.querySelectorAll('.bench-issue__calls .move'));
    };
    draw();
    return submit;
  }

  private bookToggle(): HTMLElement {
    const box = el('details', { class: 'bench-book__fold' }, el('summary', {}, 'Open the bench book'), this.bookView(this.s.book()));
    return box;
  }

  /**
   * A jury trial: tick the instructions this trial needs, hear counsel on the
   * draft at the pre-charge conference, then charge the jury.
   */
  private chargeForm(body: HTMLElement): HTMLElement {
    const list = this.s.instructions();
    // A judge starts from the model jury instructions: what every charge says
    // (or, once counsel have seen a draft, from that draft).
    if (!this.chargeStarted) {
      this.chargeStarted = true;
      for (const id of this.s.state.conference?.draft ?? this.s.modelCharge()) this.charge.add(id);
    }
    const foot = el('div', { class: 'bench-charge__foot' });
    const hear = this.button('Hear counsel on the draft ›', () => {
      this.s.conference([...this.charge]);
      this.opts.onSave(this.s);
      draw();
      body.scrollTop = 0;
    }, 'btn btn--primary');
    const submit = this.button('Charge the jury', () => {
      this.s.charge([...this.charge]);
      this.deciding = false;
      this.holdTrial = true;
      this.ui = null;
      this.render();
    }, 'btn btn--primary');
    const label = (id: InstructionId): string => list.find((i) => i.id === id)?.label ?? id;
    /** Put an instruction in the draft, or take it out. */
    const flip = (id: InstructionId): void => {
      if (!this.charge.delete(id)) this.charge.add(id);
      const at = body.scrollTop;
      draw();
      body.scrollTop = at;
    };
    const draw = (): void => {
      const held = this.s.state.conference;
      submit.textContent = `Charge the jury (${this.charge.size} ${this.charge.size === 1 ? 'instruction' : 'instructions'})`;
      foot.replaceChildren(held ? submit : hear);
      body.replaceChildren(
        held
          ? this.submissions(held.submissions, label, flip)
          : el('p', { class: 'board__intro' }, 'The model charge is ticked to start: what every jury hears. Add what this trial needs, and nothing that misstates the law. Counsel see your draft before the jury does. A missing or wrong instruction can change the verdict, and be appealed.'),
        this.bookToggle(),
        ...list.map((ins) => {
          const on = this.charge.has(ins.id);
          const b = el(
            'button',
            { class: `move move--pick bench-instruction${on ? ' move--on' : ''}`, type: 'button', 'aria-pressed': on ? 'true' : 'false' },
            el('span', { class: 'move__check', 'aria-hidden': 'true' }, on ? '✓' : ''),
            el('span', { class: 'move__label' }, el('b', {}, ins.label), el('span', { class: 'bench-instruction__text' }, ins.text)),
          );
          b.addEventListener('click', () => {
            flip(ins.id);
          });
          return b;
        }),
      );
    };
    draw();
    return foot;
  }

  /** What counsel said about the draft. Counsel are usually right, not always: the charge is the judge's. */
  private submissions(subs: Submission[], label: (id: InstructionId) => string, toggle: (id: InstructionId) => void): HTMLElement {
    const c = this.c;
    return el(
      'section',
      { class: 'bench-conference', 'aria-label': 'Counsel on your draft' },
      el('h3', { class: 'chambers__h' }, 'Counsel on your draft'),
      subs.length
        ? el(
            'ul',
            { class: 'bench-list' },
            ...subs.map((x) =>
              el(
                'li',
                {},
                el('b', {}, `${counselName(c, x.party)}: ${x.ask === 'add' ? 'add' : 'take out'} “${label(x.instruction)}”`),
                el('span', { class: 'bench-list__why' }, x.text),
                // Act on it here, rather than hunt for the instruction in the list below.
                el(
                  'span',
                  { class: 'bench-conference__act' },
                  el('span', {}, this.charge.has(x.instruction) ? '✓ In your charge' : 'Not in your charge'),
                  this.button(this.charge.has(x.instruction) ? 'Take it out' : 'Put it in', () => toggle(x.instruction), 'btn btn--small', { 'aria-label': `${this.charge.has(x.instruction) ? 'Take out' : 'Put in'}: ${label(x.instruction)}` }),
                ),
              ),
            ),
          )
        : el('p', { class: 'board__intro' }, 'Neither side has anything to say about the draft.'),
      el('p', { class: 'board__intro' }, 'Counsel argue for their own side, and they aren’t always right about the law. Change what you think should change, then charge the jury.'),
    );
  }

  /** Counsel ask for the moment out loud, in their own voice (the player's old table: the bench counsel's). */
  private askAloud(t: Trial, party: Party, ask: keyof typeof ASK_TEXT): void {
    const id = `${t.state.log.length}:${ask}`;
    if (this.asked === id) return;
    this.asked = id;
    const c = this.c;
    const speaker = party === c.playerParty ? c.counsel.player : c.counsel.opponent;
    playTake(askKey(speaker, ask, party === c.playerParty ? benchSide(c.playerParty) : undefined));
  }

  // ---- The result ------------------------------------------------------------------

  private renderResult(): void {
    const st = this.s.state;
    const sc = st.score!;
    const t = this.s.trial;
    // the judgment given: the player on the bench, in the judge's own shot
    this.stage?.hold('judge', t);
    const c = this.c;
    const v = t.state.verdict;
    const bar = threshold(c);
    const appeal = st.appeal;
    const errors = this.s.errors();
    const parts: HTMLElement[] = [];
    parts.push(
      el(
        'div',
        { class: 'bench-result__head' },
        el('span', { class: `stamp bench-stamp bench-stamp--${sc.standing}` }, STANDING_WORD[sc.standing] ?? sc.standing),
        el('p', { class: 'bench-result__verdict' }, v?.label ?? ''),
        el('p', { class: 'chambers__sub' }, `${sc.points} of ${c.difficulty * TUNING.pointsPerDifficulty} points`),
      ),
    );
    if (!this.resultSaid) {
      this.resultSaid = true;
      // Read out: the other justices' votes in the player's own court, or the
      // appeal court's answer on the player's judgment.
      if (this.panel && v?.panel) playInTurn(voteKeys(v.panel.votes, c.judge.id, v.panel.dissent ?? null));
      else if (appeal) playTake(appealKey(appealResult(appeal)));
    }
    if (this.panel) {
      const votes = v?.panel?.votes ?? {};
      parts.push(
        el('h3', { class: 'drawer__h' }, 'The court’s vote'),
        votesView(votes, (j) => (j === c.judge.id ? 'You' : this.name(j)), v?.panel?.dissent),
        el('p', { class: 'board__intro' }, sc.standing === 'overturned' ? 'The hearing pointed the other way: your vote got the result wrong.' : sc.standing === 'harmless' ? 'The right result, with a slip on one of the grounds or reasons.' : 'The right result, on every ground.'),
      );
    } else if (appeal) {
      parts.push(
        el('h3', { class: 'drawer__h' }, `${this.sideWord(appeal.appellant).replace(/^the /, 'The ')} appealed`),
        el('ul', { class: 'bench-list' }, ...sameGrounds(appeal.grounds).map((g) => el('li', {}, el('b', {}, g.n > 1 ? `${g.title} (${times(g.n)})` : g.title), el('span', { class: 'bench-list__why' }, STRENGTH_WORD[g.strength])))),
        el('p', { class: 'bench-result__reasons' }, appeal.reasons),
        // The justice who wrote for the court, on the lead ground.
        ...[quote(sceneLine((benchScenes.appeal as Record<string, string>)[errors[appeal.grounds[0]?.error ?? -1]?.kind ?? '']), ', for the court')].filter((x): x is HTMLElement => !!x),
      );
    } else {
      parts.push(el('p', { class: 'board__intro' }, v?.jury?.hung ? 'The jury could not agree: a mistrial, and nothing to appeal.' : 'Neither side found an error worth appealing. The judgment stands.'));
    }
    // Overturned: a word from the player's own court (at the Court of Appeal, the Chief Justice).
    if (sc.standing === 'overturned') {
      const court = this.panel ? 3 : Math.max(1, COURTS.findIndex((x) => x.name === this.opts.court) + 1);
      const word = quote(sceneLine((benchScenes.overturned as Record<string, string>)[String(court)]), ', afterwards');
      if (word) parts.push(word);
    }
    // How the sitting went in numbers, before the detail.
    const ledger: [string, string, string?][] = [];
    if (sc.rulings + sc.motions) ledger.push(['Rulings', `${sc.right + sc.motionsRight} of ${sc.rulings + sc.motions} right`]);
    if (sc.rulingReasons) {
      const off = sc.rulingReasons - sc.rulingReasonsRight;
      ledger.push(['Reasons for them', `${sc.rulingReasonsRight} of ${sc.rulingReasons} right`, off ? `Each wrong one took ${Math.round(TUNING.bench.wrongReason * 100)}% off the points.` : '']);
    }
    if (sc.stepIns) ledger.push(['Stepping in', `${sc.stepInsRight} of ${sc.stepIns} right`, `Against ${this.sideWord('claim')}: ${sc.fairness.claim}. Against ${this.sideWord('defence')}: ${sc.fairness.defence}.`]);
    if (sc.charge) {
      const wrong = (st.charge ?? []).filter((id) => WRONG.includes(id)).length;
      ledger.push(['The charge', `${sc.chargeGiven} of ${sc.charge} needed`, wrong ? `And ${wrong} that ${wrong === 1 ? 'misstates' : 'misstate'} the law.` : '']);
    }
    if (sc.findings) ledger.push([this.panel ? 'Votes' : 'Findings', `${sc.findingsRight} of ${sc.findings} borne out`], ['Reasons given', `${sc.reasonsSound} of ${sc.reasons} on the record`]);
    if (ledger.length) {
      parts.push(
        el('h3', { class: 'drawer__h' }, 'Your sitting'),
        el('dl', { class: 'ledger' }, ...ledger.map(([name, score, note]) => el('div', { class: 'ledger__row' }, el('dt', {}, name), el('dd', {}, score), note ? el('dd', { class: 'ledger__note' }, note) : null))),
      );
    }
    // The board, revealed with the appeal: how close each issue was.
    parts.push(
      el('h3', { class: 'drawer__h' }, this.panel ? 'How far each ground was made out' : 'The board, revealed'),
      el(
        'ul',
        { class: 'proof-list' },
        ...c.issues.map((i) => {
          const p = Math.round(t.state.proof[i.id] ?? 0);
          const f = st.findings?.find((x) => x.issue === i.id);
          const met = this.panel ? 'made out' : 'proved';
          return proofRow(i.name, p, bar, f ? `You found it ${f.proved ? met : `not ${met}`}` : p >= bar ? 'Proved' : 'Not proved');
        }),
      ),
    );
    // Every ruling, with the right call.
    const rulings = this.s.rulings();
    if (rulings.length || st.motions.length) {
      parts.push(
        el('h3', { class: 'drawer__h' }, 'Your rulings, one by one'),
        el(
          'ul',
          { class: 'call-list' },
          ...st.motions.map((m) => callRow((m.missing.length === 0) === !!m.granted, m.label, 'Motion', `You ${m.granted ? 'granted' : 'denied'} it: ${m.missing.length === 0 ? 'counsel showed what it needs' : 'counsel couldn’t show what it needs'}.`)),
          ...rulings.map((r) =>
            callRow(
              r.right,
              this.questionTopic(t, r.item),
              GROUND_LABEL[r.ground],
              `You ${r.sustained ? 'sustained' : 'overruled'} it.${r.right ? '' : ` It should have been ${r.sustained ? 'overruled' : 'sustained'}.`}`,
              ...(r.reason ? [el('span', { class: 'bench-list__why' }, `Your reason: “${rulingReasonText(r.reason) ?? ''}”${r.right && !r.reasonRight ? ` The right reason: “${rulingReasonText(rightRulingReason(r.kind, r.ground, r.sustained)) ?? ''}”` : ''}`)] : []),
            ),
          ),
        ),
      );
    }
    if (errors.length && !appeal && !this.panel && !v?.jury?.hung) {
      // No appeal: either nothing went against the side that lost, or what did was too slight to be worth one.
      const lost: Party[] = v?.result === 'partial' ? ['claim', 'defence'] : v?.result === 'claim' ? ['defence'] : ['claim'];
      const against = errors.filter((e) => lost.includes(e.against)).length;
      const n = (k: number): string => (k === 1 ? '1 error' : `${k} errors`);
      parts.push(
        el(
          'p',
          { class: 'board__intro' },
          against
            ? `There ${against === 1 ? 'was' : 'were'} ${n(against)} against the side that lost, but too slight to be worth an appeal${errors.length > against ? `, and ${n(errors.length - against)} against the side that won` : ''}.`
            : `There ${errors.length === 1 ? 'was 1 error' : `were ${errors.length} errors`}, but none against the side that lost.`,
        ),
      );
    }

    const done = this.button('Back to chambers', () => this.quit(), 'btn btn--primary');
    this.root.replaceChildren(
      el(
        'div',
        { class: 'screen screen--set trial bench-result' },
        ...(this.stage ? [this.stage.el] : [backdrop()]),
        this.hud('How it held up'),
        el('div', { class: 'set__window', 'aria-hidden': 'true' }),
        el('section', { class: 'glass set__panel board-panel bench__panel', 'aria-label': 'The result' }, el('div', { class: 'board__content' }, ...parts), el('div', { class: 'moves__foot' }, done)),
      ),
    );
  }
}

/** One call in the result's list: right or wrong first (a word and a mark, never colour alone), then what it was. */
function callRow(right: boolean, what: string, kind: string, note: string, ...more: HTMLElement[]): HTMLElement {
  return el(
    'li',
    { class: `call call--${right ? 'right' : 'wrong'}` },
    el('span', { class: 'call__mark' }, right ? '✓ Right' : '✗ Wrong'),
    el('div', { class: 'call__body' }, el('b', {}, what), el('span', { class: 'call__kind' }, kind), el('span', { class: 'bench-list__why' }, note), ...more),
  );
}

/** The same ground twice (two warnings without cause, say) reads once, with how often. */
function sameGrounds<G extends { title: string; strength: Strength }>(grounds: G[]): (G & { n: number })[] {
  const out: (G & { n: number })[] = [];
  for (const g of grounds) {
    const same = out.find((x) => x.title === g.title && x.strength === g.strength);
    if (same) same.n++;
    else out.push({ ...g, n: 1 });
  }
  return out;
}

/**
 * A motion's basis in words. What counsel holds is named by what was found
 * (the lead's summary); a gap by the question that would have found it, so
 * nothing the side doesn't hold is given away.
 */
function factText(c: CaseFile, id: string, held: boolean): string {
  const lead = c.investigation.leads.find((l) => l.reveals.includes(id));
  if (!lead) return held ? 'The file itself' : 'the file';
  return held ? lead.summary : lead.teaser;
}
