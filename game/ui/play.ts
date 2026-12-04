// The text prototype: plays a whole case on the phone with no graphics.
// Intake, investigation, pretrial, trial, verdict. The 3D office and
// courtroom replace the backdrop later; the rules underneath stay the same.

import { CaseRun } from '../rules/caserun.ts';
import { GROUND_LABEL } from '../rules/stock.ts';
import { TUNING } from '../rules/tuning.ts';
import { outcomeScene, threshold } from '../rules/verdict.ts';
import { attentionWord, leanWord } from '../rules/jury.ts';
import type { Action, Choice, Trial, TrialEvent } from '../rules/trial.ts';
import type { CaseFile, Ground, Lead, Memory } from '../rules/types.ts';
import { el } from './dom.ts';
import { CourtStage } from './court-stage.ts';
import { addToRecord, onRecord, updateRecord, type RecordEntry } from '../rules/career.ts';
import { TUNING as T } from '../rules/tuning.ts';
import { clearRun, loadCareer, loadRun, saveCareer, saveRun } from './save.ts';
import { voiceButton } from '../voice/player.ts';
import { setScene } from './scene.ts';
import { subtitles, type TalkLine } from './talk.ts';
import type { CareerPath } from '../rules/career.ts';

const KIND_LABEL: Record<Lead['kind'], string> = {
  interview: 'Interview',
  records: 'Records',
  scene: 'Scene visit',
  expert: 'Expert',
};

export class PlayScreen {
  private run: CaseRun;
  private root: HTMLElement;
  private onQuit: () => void;
  /** Themes or closing points ticked but not yet confirmed. */
  private picks = new Set<string>();
  /** How many trial log entries have been drawn already. */
  private drawn = 0;
  private recordOpen = false;
  /** Set when this playthrough put the case on the career record. */
  private counted = false;
  /** The 3D courtroom over the trial text (null outside the trial). */
  private stage: CourtStage | null = null;

  /** What the judge and rival remember, for a fresh start (a saved run keeps its own). */
  private memory: Memory | undefined;

  /** The career's chair and stage: which office the case's set uses. */
  private seat: { path: CareerPath; stage: number };
  /** The case board: the tab showing and the lead picked to read. */
  private boardTab: 'leads' | 'notes' | 'file' = 'leads';
  private pickedLead: string | null = null;
  /** A scene playing over the board (a lead just followed, or a note read again). */
  private scene: { lines: string[]; note?: { text: string; disclosed?: string }; then: 'board' | 'pretrial'; at: number } | null = null;
  /** The intake scene's line showing, so a redraw keeps the place. */
  private intakeAt = 0;

  constructor(root: HTMLElement, c: CaseFile, onQuit: () => void, fresh = false, memory?: Memory, seat?: { path: CareerPath; stage: number }) {
    this.root = root;
    this.onQuit = onQuit;
    this.memory = memory;
    this.seat = seat ?? { path: c.path === 'crown' ? 'crown' : 'defence', stage: c.stage };
    const saved = fresh ? null : loadRun(c.id);
    const seed = saved?.seed ?? `${c.id}-${Date.now().toString(36)}`;
    this.run = new CaseRun(c, seed, saved?.state, memory);
    this.counted = saved?.counted ?? false;
    this.render();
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
    // A lost trial stays saved until it's appealed (or not), so the player can come back to it.
    if (this.run.state.stage === 'done' && !this.run.canAppeal()) clearRun();
    else saveRun({ caseId: this.c.id, seed: this.run.state.seed, state: this.run.state, counted: this.counted });
  }

  private name(id: string): string {
    if (id === this.c.counsel.player) return 'You';
    return this.c.cast.find((m) => m.id === id)?.name ?? id;
  }

  private lineText(id: string): { speaker: string; text: string; who: string } {
    const l = this.c.lines.find((x) => x.id === id);
    return l ? { speaker: this.name(l.speaker), text: l.text, who: l.speaker } : { speaker: '', text: id, who: '' };
  }

  private dialogue(ids: string[] | undefined): HTMLElement {
    return el(
      'div',
      { class: 'talk' },
      ...(ids ?? []).map((id) => {
        const { speaker, text, who } = this.lineText(id);
        return el('p', { class: 'talk__line' }, el('b', {}, `${speaker}: `), text, voiceButton(id, who, this.c.counsel.player));
      }),
    );
  }

  private header(step: string): HTMLElement {
    return el(
      'header',
      { class: 'bar' },
      el('button', { class: 'bar__back', type: 'button', 'aria-label': 'Back to your docket' }, '‹'),
      el('div', { class: 'bar__title' }, el('span', { class: 'bar__case' }, this.c.title), el('span', { class: 'bar__step' }, step)),
    );
  }

  private wireBack(node: HTMLElement): void {
    node.querySelector('.bar__back')?.addEventListener('click', () => {
      this.stage?.close();
      this.stage = null;
      this.onQuit();
    });
  }

  private button(label: string, onClick: () => void, cls = 'btn', extra: Record<string, string | boolean | undefined> = {}): HTMLButtonElement {
    const b = el('button', { class: cls, type: 'button', ...extra }, label);
    b.addEventListener('click', onClick);
    return b;
  }

  render(): void {
    if (this.run.state.stage !== 'trial' && this.stage) {
      this.stage.close();
      this.stage = null;
    }
    const stage = this.run.state.stage;
    // Intake and the case board sit on the set, in the office; the rest are
    // still pages of their own (they move onto the set next, docs/MENUS.md).
    const onSet = stage === 'intake' || stage === 'investigation' || !!this.scene;
    if (onSet) setScene({ room: 'office', shot: stage === 'intake' ? 'desk' : 'board', ...this.seat, tallFocus: 0.17 });
    else setScene(null);
    if (this.scene) this.renderScene();
    else if (stage === 'intake') this.renderIntake();
    else if (stage === 'investigation') this.renderInvestigation();
    else if (stage === 'pretrial') this.renderPretrial();
    else if (stage === 'trial') this.renderTrial();
    else this.renderResult();
    this.save();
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
    const back = el('button', { class: 'hud__back', type: 'button', 'aria-label': 'Back to your docket' }, '‹');
    back.addEventListener('click', () => {
      this.stage?.close();
      this.stage = null;
      this.onQuit();
    });
    return el(
      'header',
      { class: 'hud glass' },
      back,
      el('div', { class: 'hud__title' }, el('h1', { class: 'hud__name' }, this.c.title), el('span', { class: 'hud__sub' }, step)),
      pill ? el('span', { class: 'hud__pill' }, pill) : null,
    );
  }

  private talkLines(ids: string[] | undefined): TalkLine[] {
    return (ids ?? []).map((id) => {
      const { speaker, text, who } = this.lineText(id);
      return { speaker, text, who, lineId: id };
    });
  }

  /** Prep days as diamonds, for the pill. */
  private daysPill(): HTMLElement {
    const s = this.run.state;
    const total = this.c.intake.prepDays;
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
        el('dt', {}, c.playerParty === 'claim' && c.kind === 'criminal' ? 'Accused' : 'Client'),
        el('dd', {}, this.name(c.intake.client)),
        el('dt', {}, 'Judge'),
        el('dd', {}, this.name(c.judge.id)),
        el('dt', {}, this.otherSide()),
        el('dd', {}, this.name(c.counsel.opponent)),
        el('dt', {}, 'Prep'),
        el('dd', {}, `${c.intake.prepDays} days · difficulty ${c.difficulty} of 5`),
      ),
    );
  }

  // ---- Intake ----------------------------------------------------------------

  private renderIntake(): void {
    const lines = this.talkLines([...(this.c.intake.lines ?? []), ...this.run.recallLines('intake')]);
    const go = this.button('Open the case board ›', () => {
      this.intakeAt = 0;
      this.run.begin();
      this.render();
    }, 'btn btn--primary say__done');
    const file = el('div', { class: 'glass set__panel play__file' }, this.fileCard(true));
    const page = el(
      'div',
      { class: 'screen screen--set play play--intake' },
      this.hud('Intake', `Difficulty ${this.c.difficulty} of 5`),
      this.steps(0),
      el('div', { class: 'set__window', 'aria-hidden': 'true' }),
      file,
      lines.length
        ? subtitles(lines, { playerId: this.c.counsel.player, done: go, start: this.intakeAt, onLine: (i) => (this.intakeAt = i) })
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

    const tab = (id: 'leads' | 'notes' | 'file', label: string, n?: number) => {
      const on = this.boardTab === id;
      const b = el('button', { class: `tabs__tab${on ? ' tabs__tab--on' : ''}`, type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false' }, label, n !== undefined ? el('span', { class: 'tabs__n' }, String(n)) : null);
      b.addEventListener('click', () => {
        this.boardTab = id;
        this.pickedLead = null;
        this.render();
      });
      return b;
    };

    let content: HTMLElement;
    if (this.boardTab === 'leads') {
      const cards = [
        ...leads.map((l) => {
          const on = this.pickedLead === l.id;
          const b = el(
            'button',
            { class: `lead-card${on ? ' lead-card--on' : ''}`, type: 'button', 'aria-pressed': on ? 'true' : 'false' },
            el('span', { class: 'lead-card__kind' }, `${KIND_LABEL[l.kind]} · ${l.days} ${l.days === 1 ? 'day' : 'days'}`),
            el('span', { class: 'lead-card__title' }, l.label),
            el('span', { class: 'lead-card__teaser' }, l.teaser),
          );
          b.addEventListener('click', () => {
            this.pickedLead = on ? null : l.id;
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
    } else if (this.boardTab === 'notes') {
      content = s.notes.length
        ? el(
            'div',
            { class: 'note-list' },
            ...s.notes
              .slice()
              .reverse()
              .map((n) => {
                const b = el(
                  'button',
                  { class: 'note-card', type: 'button', disabled: !n.lines?.length },
                  el('span', { class: 'note-card__text' }, n.text),
                  n.disclosed ? el('span', { class: 'note-card__disclosed' }, el('b', {}, 'Disclosed to the defence: '), n.disclosed) : null,
                  n.lines?.length ? el('span', { class: 'note-card__more' }, 'Hear it again ›') : null,
                );
                b.addEventListener('click', () => {
                  this.scene = { lines: n.lines ?? [], then: 'board', at: 0 };
                  this.render();
                });
                return b;
              }),
          )
        : el('p', { class: 'board__empty' }, 'No notes yet. Follow a lead and what you learn is pinned here.');
    } else {
      content = el('div', { class: 'note-list' }, this.fileCard(true));
    }

    const intro = appeal
      ? 'Read the trial record and chase what it missed. Every lead costs prep days, and there are more leads than days.'
      : this.c.playerParty === 'claim' && this.c.kind === 'criminal'
        ? 'Every lead costs prep days. The Crown must disclose what it finds: anything that could help the defence goes to them too.'
        : 'Every lead costs prep days. There are more leads than days.';

    const board = el(
      'section',
      { class: 'glass set__panel board-panel', 'aria-label': appeal ? 'The record' : 'Case board' },
      el('div', { class: 'tabs', role: 'tablist' }, tab('leads', 'Leads', leads.length), tab('notes', 'Notes', s.notes.length), tab('file', 'File')),
      el('p', { class: 'board__intro' }, intro),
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
              const lead = this.run.follow(picked.id);
              this.pickedLead = null;
              this.boardTab = 'leads';
              const note = s.notes[s.notes.length - 1];
              this.scene = {
                lines: lead.lines ?? [],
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
      : el(
          'div',
          { class: 'sheet sheet--bare' },
          this.button(appeal ? 'Done reading: write the factum ›' : 'Done investigating: go to pretrial ›', () => {
            this.run.endInvestigation();
            this.render();
          }, 'btn btn--set'),
        );

    const page = el(
      'div',
      { class: 'screen screen--set play play--board' },
      this.hud(appeal ? 'The record' : 'Investigation', this.daysPill()),
      this.steps(1),
      el('div', { class: 'set__window', 'aria-hidden': 'true' }),
      board,
      sheet,
    );
    this.root.replaceChildren(page);
  }

  /** A lead's scene (or a note heard again), then what was learned, over the board. */
  private renderScene(): void {
    const sc = this.scene!;
    const appeal = this.c.court === 'appeal';
    const done = () => {
      this.scene = null;
      this.render();
    };
    const label = sc.then === 'pretrial' ? (appeal ? 'Write the factum ›' : 'Go to pretrial ›') : 'Back to the board';
    const finish = this.button(label, done, 'btn btn--primary say__done');
    const learned = sc.note
      ? el(
          'section',
          { class: 'glass set__panel learned', 'aria-live': 'polite' },
          el('p', { class: 'kicker' }, 'Pinned to your notes'),
          el('p', { class: 'learned__text' }, sc.note.text),
          sc.note.disclosed ? el('p', { class: 'learned__disclosed' }, el('b', {}, 'Disclosed to the defence: '), sc.note.disclosed) : null,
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
          onLine: (i) => {
            sc.at = i;
            if (learned && i >= lines.length - 1) learned.hidden = false;
          },
        })
      : el('div', { class: 'say glass' }, finish);
    const page = el(
      'div',
      { class: 'screen screen--set play play--board' },
      this.hud(appeal ? 'The record' : 'Investigation', this.daysPill()),
      this.steps(1),
      el('div', { class: 'set__window', 'aria-hidden': 'true' }),
      learned,
      talk,
    );
    this.root.replaceChildren(page);
  }

  // ---- Pretrial ------------------------------------------------------------------

  private renderPretrial(): void {
    const s = this.run.state;
    const offer = this.c.offer;
    const theories = this.run.availableTheories().map((t) =>
      el(
        'label',
        { class: `card choice${s.theory === t.id ? ' choice--on' : ''}` },
        el('input', { type: 'radio', name: 'theory', value: t.id, checked: s.theory === t.id }),
        el('span', {}, el('b', {}, t.label), el('br', {}), t.summary),
      ),
    );
    const motions = s.motionRuled
      ? [el('p', { class: 'card' }, s.motion ? `${this.c.motions.find((m) => m.id === s.motion)?.label}: ${s.granted.includes(s.motion) ? 'granted' : 'denied'}.` : 'No motion brought.'), this.dialogue(this.motionLines())]
      : [
          ...this.run.motions().map((m) =>
            el(
              'article',
              { class: 'card' },
              el('h3', {}, m.label),
              el('p', {}, m.argument),
              this.button('Bring this motion', () => {
                this.run.bringMotion(m.id);
                this.render();
              }),
            ),
          ),
          this.button('No motion', () => {
            this.run.bringMotion(null);
            this.render();
          }, 'btn btn--quiet'),
        ];
    const offerCard =
      offer && s.offer === 'open'
        ? el(
            'article',
            { class: 'card offer' },
            el('p', { class: 'kicker' }, this.c.kind === 'civil' ? 'The other side offers to settle' : this.c.playerParty === 'defence' ? 'The Crown makes an offer' : 'The defence offers a plea'),
            el('h3', {}, offer.label),
            el('p', {}, offer.terms),
            this.dialogue(offer.lines),
            el('p', { class: 'muted' }, `Taking it counts as a partial result (${Math.round(TUNING.outcomeWeight.partial * 100)}% of the points).`),
            el(
              'div',
              { class: 'row' },
              this.button('Take the deal', () => {
                this.run.acceptOffer();
                this.render();
              }),
              this.button('Turn it down', () => {
                this.run.declineOffer();
                this.render();
              }, 'btn btn--quiet'),
            ),
          )
        : null;
    const ready = !!s.theory && s.motionRuled && s.offer !== 'open';
    // The Crown may withdraw a charge it can't prove: an honourable partial result.
    const withdraw = this.run.canWithdraw()
      ? el(
          'section',
          { class: 'card stack' },
          el('h2', { class: 'section' }, 'Or withdraw the charge'),
          el('p', { class: 'muted' }, `If the case won't stand up, the Crown can withdraw it before trial. It counts as a partial result (${Math.round(TUNING.outcomeWeight.partial * 100)}% of the points).`),
          this.button('Withdraw the charge', () => {
            if (!window.confirm('Withdraw the charge? The case ends here as a partial result.')) return;
            this.run.withdraw();
            this.render();
          }, 'btn btn--quiet'),
        )
      : null;
    const page = el(
      'div',
      { class: 'screen' },
      this.header(this.c.court === 'appeal' ? 'The factum' : 'Pretrial'),
      el(
        'main',
        { class: 'body' },
        offerCard,
        el('h2', { class: 'section' }, this.c.court === 'appeal' ? 'Your lead argument' : 'Theory of the case'),
        el('p', { class: 'muted' }, 'Your theory decides which themes you can open with.'),
        el('div', { class: 'stack', role: 'radiogroup' }, ...theories),
        el('h2', { class: 'section' }, this.c.court === 'appeal' ? 'One application' : 'One motion'),
        ...motions,
        this.button(ready ? (this.c.court === 'appeal' ? 'Go to the Court of Appeal' : 'Go to court') : s.offer === 'open' ? 'Answer the offer first' : this.c.court === 'appeal' ? 'Pick a lead argument and decide on an application' : 'Pick a theory and decide on a motion', () => {
          if (!ready) return;
          this.run.startTrial();
          this.drawn = 0;
          this.render();
        }, 'btn btn--primary', { disabled: !ready }),
        withdraw,
      ),
    );
    page.querySelectorAll<HTMLInputElement>('input[name="theory"]').forEach((input) =>
      input.addEventListener('change', () => {
        this.run.chooseTheory(input.value);
        this.render();
      }),
    );
    this.root.replaceChildren(page);
    this.wireBack(page);
  }

  private motionLines(): string[] | undefined {
    const s = this.run.state;
    const m = this.c.motions.find((x) => x.id === s.motion);
    if (!m) return undefined;
    return s.granted.includes(m.id) ? m.grantedLines : m.deniedLines;
  }

  // ---- Trial -----------------------------------------------------------------------

  private renderTrial(): void {
    const t = this.run.trial;
    let page = this.root.querySelector<HTMLElement>('.screen--trial');
    if (!page) {
      page = el(
        'div',
        { class: 'screen screen--trial' },
        this.header(this.c.court === 'appeal' ? 'Hearing' : 'Trial'),
        this.courtStage().el,
        el('section', { class: 'board', 'aria-label': 'Issues board' }),
        el('main', { class: 'log', 'aria-live': 'polite' }),
        el('section', { class: 'actions', 'aria-label': 'Your move' }),
      );
      this.root.replaceChildren(page);
      this.wireBack(page);
      this.drawn = 0;
    }
    this.drawBoard(page.querySelector('.board') as HTMLElement, t);
    this.drawLog(page.querySelector('.log') as HTMLElement, t);
    this.drawActions(page.querySelector('.actions') as HTMLElement, t);
    this.stage?.follow(t);
  }

  private courtStage(): CourtStage {
    this.stage?.close();
    this.stage = new CourtStage(this.c, new Map(this.c.cast.map((m) => [m.id, m.name])));
    return this.stage;
  }

  private drawBoard(node: HTMLElement, t: Trial): void {
    const s = t.state;
    const bar = threshold(this.c);
    const me = t.player;
    // On appeal an issue is a ground, and its meter is how far the court accepts it.
    const appeal = t.panel;
    const meters = this.c.issues.map((i) => {
      const p = s.proof[i.id] ?? 0;
      const proved = p >= bar;
      // Round down so the number never contradicts the label (74.6 is "74 · doubt").
      const shown = Math.floor(p);
      const word = appeal ? (proved ? 'made out' : 'not yet') : proved ? 'proved' : 'doubt';
      const long = appeal ? (proved ? 'made out' : 'not made out') : proved ? 'proved' : 'reasonable doubt';
      return el(
        'div',
        { class: `issue${proved ? ' issue--proved' : ' issue--doubt'}` },
        el('div', { class: 'issue__top' }, el('span', { class: 'issue__name' }, i.name), el('span', { class: 'issue__val' }, `${shown} · ${word}`)),
        el(
          'div',
          { class: 'meter', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(shown), 'aria-label': `${i.name}: ${shown}, ${long}` },
          el('span', { class: 'meter__fill', style: `width:${p}%` }),
          el('span', { class: 'meter__bar', style: `left:${bar}%` }),
        ),
      );
    });
    const goal = appeal
      ? me === 'claim'
        ? `Two of the three justices must accept any one ground at ${bar}.`
        : `Keep every ground below ${bar} for at least two of the three justices.`
      : s.jury
      ? me === 'defence'
        ? `Every juror must find every issue at ${bar} to convict. Keep one issue below ${bar} in any juror's mind.`
        : `Every juror must find every issue at ${bar} or more.`
      : me === 'defence'
        ? `You need any one issue below ${bar}.`
        : `You need every issue at ${bar} or more.`;
    node.replaceChildren(
      el('div', { class: 'board__issues' }, ...meters),
      (appeal ? this.benchBox(t) : this.juryBox(t)) ?? '',
      el(
        'p',
        { class: 'board__stats' },
        el('span', {}, `Your AP ${Math.max(0, s.ap[me])}`),
        el('span', {}, `Their AP ${Math.max(0, s.ap[t.opponent])}`),
        el('span', {}, `${appeal ? "The bench's" : "Judge's"} patience ${Math.round(s.patience[me])}`),
      ),
      el('p', { class: 'board__goal' }, goal),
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

  private drawLog(node: HTMLElement, t: Trial): void {
    const log = t.state.log;
    for (; this.drawn < log.length; this.drawn++) {
      const e = log[this.drawn] as TrialEvent;
      node.append(this.eventNode(e));
    }
    node.scrollTop = node.scrollHeight;
  }

  private eventNode(e: TrialEvent): HTMLElement {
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
        return el('p', { class: 'log__ruling' }, e.text);
      case 'proof': {
        const parts = Object.entries(e.effects ?? {}).map(([id, d]) => {
          const name = this.c.issues.find((i) => i.id === id)?.name ?? id;
          return `${name} ${d > 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(1)}`;
        });
        return el('p', { class: 'log__proof' }, parts.join(' · '));
      }
      case 'verdict':
        return el('p', { class: 'log__verdict' }, `${this.name(e.speaker ?? '')}: ${e.text}`);
      case 'jury':
        return el('p', { class: 'log__jury' }, e.text);
      default:
        return el('p', { class: 'log__note' }, e.text);
    }
  }

  private act(a: Action): void {
    const t = this.run.trial;
    t.act(a);
    this.run.update();
    this.picks.clear();
    this.render();
  }

  private drawActions(node: HTMLElement, t: Trial): void {
    const prompt = t.prompt;
    const choices = t.choices();
    const parts: (HTMLElement | null)[] = [];
    const s = t.state;
    const stand = s.stand ? this.name(s.stand) : '';
    switch (prompt) {
      case 'themes': {
        const need = t.themeCount;
        parts.push(el('p', { class: 'prompt' }, `Opening: pick ${need} themes. Your helpful moves on their issues count 20% more.`));
        for (const th of t.theory.themes) {
          const on = this.picks.has(th.id);
          parts.push(
            this.button(`${on ? '☑' : '☐'} ${th.label}`, () => {
              if (on) this.picks.delete(th.id);
              else if (this.picks.size < need) this.picks.add(th.id);
              this.drawActions(node, t);
            }, `btn btn--pick${on ? ' btn--on' : ''}`, { 'aria-pressed': on ? 'true' : 'false' }),
          );
        }
        parts.push(this.button('Make the opening', () => this.act({ type: 'themes', ids: [...this.picks] }), 'btn btn--primary', { disabled: this.picks.size !== need }));
        break;
      }
      case 'objection': {
        parts.push(el('p', { class: 'prompt' }, 'Object before the answer? A wrong ground costs patience.'));
        const grounds = choices.filter((c) => c.action.type === 'object');
        if (grounds.length) {
          parts.push(
            el(
              'div',
              { class: 'grid2' },
              ...grounds.map((c) => this.button(`${GROUND_LABEL[c.tag as Ground]} · ${c.cost} AP`, () => this.act(c.action), 'btn btn--object')),
            ),
          );
        }
        for (const c of choices.filter((x) => x.action.type !== 'object')) parts.push(this.choiceButton(c));
        break;
      }
      case 'call': {
        parts.push(el('p', { class: 'prompt' }, 'Your case. Call a witness, or close your case.'));
        for (const c of choices) parts.push(this.choiceButton(c));
        break;
      }
      case 'direct':
      case 'cross': {
        parts.push(el('p', { class: 'prompt' }, `${prompt === 'direct' ? 'Direct examination' : 'Cross-examination'}: ${stand}${this.witnessState(t)}`));
        for (const c of choices) parts.push(this.choiceButton(c));
        break;
      }
      case 'question': {
        const q = t.question;
        parts.push(el('p', { class: 'prompt' }, `${q ? this.name(q.justice) : 'The bench'} has a question. Answer from the record: an answer it doesn't support backfires.`));
        for (const c of choices) parts.push(this.choiceButton(c));
        break;
      }
      case 'closing': {
        const max = Math.max(0, s.ap[t.player]);
        parts.push(
          el(
            'p',
            { class: 'prompt' },
            t.panel
              ? `Submissions: pick up to ${max} points, in the order you'll make them. A justice may stop you with a question. Only what the record supports lands.`
              : `Closing: pick up to ${max} points. Only what's on the record lands; the rest backfires.`,
          ),
        );
        for (const c of choices) {
          const id = (c.action as { ids: string[] }).ids[0] as string;
          const on = this.picks.has(id);
          parts.push(
            this.button(`${on ? '☑' : '☐'} ${c.label}`, () => {
              if (on) this.picks.delete(id);
              else if (this.picks.size < max) this.picks.add(id);
              this.drawActions(node, t);
            }, `btn btn--pick${on ? ' btn--on' : ''}`, { 'aria-pressed': on ? 'true' : 'false' }),
          );
        }
        parts.push(this.button(t.panel ? 'Make your submissions' : 'Close', () => this.act({ type: 'close', ids: [...this.picks] }), 'btn btn--primary'));
        break;
      }
      case 'done': {
        parts.push(this.button('See the result', () => this.render(), 'btn btn--primary'));
        break;
      }
    }
    const recordBtn = this.button(this.recordOpen ? 'Hide the record' : `The record (${s.record.length})`, () => {
      this.recordOpen = !this.recordOpen;
      this.drawActions(node, t);
    }, 'btn btn--quiet btn--small');
    node.replaceChildren(...parts.filter((p): p is HTMLElement => !!p), recordBtn, this.recordOpen ? this.recordList(t) : el('span', {}));
  }

  private witnessState(t: Trial): string {
    const stand = t.state.stand;
    if (!stand) return '';
    const ws = t.ws(stand);
    return ` (composure ${Math.round(ws.composure)}, credibility ${Math.round(ws.credibility)})`;
  }

  private choiceButton(c: Choice): HTMLButtonElement {
    const tag = c.tag && c.tag !== 'question' && c.tag !== 'finish' && c.tag !== 'rest' && c.tag !== 'answer' ? `${c.tag[0]?.toUpperCase()}${c.tag.slice(1)}: ` : '';
    const cost = c.cost ? ` · ${c.cost} AP` : '';
    const cls = c.action.type === 'finish' || c.action.type === 'rest' || c.action.type === 'allow' ? 'btn btn--quiet' : `btn btn--${c.tag ?? 'act'}`;
    return this.button(`${tag}${c.label}${cost}`, () => this.act(c.action), cls);
  }

  /** Plain-language list of what's on the record, for building a closing. */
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

  private renderResult(): void {
    const s = this.run.state;
    const r = s.result;
    if (!r) return;
    const outcomeLabel = { win: 'Win', partial: 'Partial', loss: 'Loss' }[r.outcome];
    // The first finish of a case goes on the career record; replays are practice.
    const career = loadCareer();
    if (!onRecord(career, this.c.id)) {
      addToRecord(career, this.recordEntry());
      saveCareer(career);
      this.counted = true;
      this.save();
    }
    const kept = onRecord(career, this.c.id);
    const recordNote = this.counted
      ? el('p', { class: 'muted' }, 'Added to your record.')
      : el('p', { class: 'muted' }, `Practice run: your record keeps your first result (${kept?.label ?? 'earlier'}).`);
    const verdict = s.trial?.verdict;
    const bar = threshold(this.c);
    const issues = verdict
      ? el(
          'ul',
          { class: 'plain' },
          ...this.c.issues.map((i) => {
            // Round down, so a 74.6 shows as 74 and never reads "75, not proved".
            const p = Math.floor(s.trial?.proof[i.id] ?? 0);
            const proved = verdict.proved[i.id] ?? p >= bar;
            const words = this.c.court === 'appeal' ? (proved ? 'accepted by the court' : 'not accepted') : proved ? 'proved' : 'not proved';
            return el('li', {}, `${i.name}: ${p} (${words})`);
          }),
        )
      : null;
    const page = el(
      'div',
      { class: 'screen' },
      this.header('Result'),
      el(
        'main',
        { class: 'body' },
        el(
          'section',
          { class: `card result result--${r.outcome}` },
          el('p', { class: 'kicker' }, r.via === 'trial' ? (this.c.court === 'appeal' ? 'Court of Appeal' : 'Verdict') : r.via === 'deal' ? 'Deal' : 'Withdrawn'),
          el('h2', {}, r.label),
          el('p', { class: 'result__outcome' }, `${outcomeLabel} · ${r.points} record points`),
          issues,
          this.juryVotes(),
          this.benchVotes(),
          recordNote,
        ),
        this.appealCard(),
        // A withdrawn charge and a hung jury have their own scenes: the partial one is written for the deal or the lesser offence.
        this.dialogue([...outcomeScene(this.c, r.outcome, r.via, r.via === 'trial' && !!this.run.state.trial?.verdict?.jury?.hung), ...this.run.recallLines('result')]),
        el('section', { class: 'card' }, el('p', { class: 'kicker' }, 'For the office'), el('h3', {}, this.c.memento.name), el('p', {}, this.c.memento.description)),
        this.button('Play the case again', () => {
          clearRun();
          const fresh = new PlayScreen(this.root, this.c, this.onQuit, true, this.memory ?? this.run.state.memory, this.seat);
          void fresh;
        }, 'btn btn--primary'),
        this.button('Back to your docket', () => this.onQuit(), 'btn btn--quiet'),
      ),
    );
    this.root.replaceChildren(page);
    this.wireBack(page);
    window.scrollTo(0, 0);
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
      el('p', {}, errors ? 'The trial judge may have made a mistake that hurt your client. ' : 'You can appeal, though nothing obvious went wrong at trial. '),
      el('p', { class: 'muted' }, `A win on appeal is worth ${Math.round(T.outcomeWeight.appealWin * 100)}% of a trial win. You get one appeal.`),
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
    const grounds = this.run.appealGrounds();
    const picked = new Set<string>();
    const max = T.appeal.maxGrounds;
    const file = this.button('File the appeal', () => {
      this.run.appeal([...picked]);
      if (this.counted) {
        const career = loadCareer();
        updateRecord(career, this.recordEntry());
        saveCareer(career);
      }
      this.save();
      this.render();
    }, 'btn btn--primary');
    file.disabled = true;
    const items = grounds.map((g) => {
      const box = el('input', { type: 'checkbox', value: g.id }) as HTMLInputElement;
      const label = el('label', { class: 'card choice' }, box, el('span', {}, el('b', {}, g.title), el('br', {}), g.detail));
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
      { class: 'screen' },
      this.header('Appeal'),
      el(
        'main',
        { class: 'body' },
        el('p', {}, `Pick up to ${max} grounds. Three judges will ask one question: without the mistake, would the verdict have been different? Weak grounds waste the panel's time and count against you.`),
        el('div', { class: 'stack' }, ...items),
        file,
        this.button('Back to the result', () => this.render(), 'btn btn--quiet'),
      ),
    );
    this.root.replaceChildren(page);
    this.wireBack(page);
    window.scrollTo(0, 0);
  }
}
