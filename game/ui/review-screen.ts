// An appeal from another judge's trial (game/rules/review.ts, docs/BENCH.md
// section 3). The player presides with two other justices: reads the record
// and the grounds, votes on each one, and sees how the court decided and
// whether the vote got it right. One page of glass over the empty
// courtroom; the hearing itself isn't played, since the trial below was.

import type { Strength } from '../rules/appeal.ts';
import { JUSTICES, PLAYER, type Review } from '../rules/review.ts';
import { TUNING } from '../rules/tuning.ts';
import { arrive, el } from './dom.ts';
import { gameMenuButton } from './game-menu.ts';
import { numbered } from './keys.ts';
import { backdrop, proofRow, STANDING_WORD, votesView } from './chambers.ts';
import { setScene } from './scene.ts';
import { playInTurn } from '../voice/player.ts';
import { voteKeys } from '../voice/extras.ts';

export interface ReviewScreenOptions {
  review: Review;
  /** The court has voted: put the hearing on the bench record. */
  onFinish: (r: Review) => void;
  onQuit: () => void;
}

const STRENGTH_WORD: Record<Strength, string> = {
  decisive: 'Decisive: without the error, the result could well have been different',
  material: 'Material: a judgment call either way',
  slight: 'Slight: it couldn’t have changed the result',
  none: 'No real error at all',
};

export function renderReview(root: HTMLElement, opts: ReviewScreenOptions): void {
  setScene(null);
  const r = opts.review;
  const c = r.c;
  const accepts: Record<string, boolean | null> = {};
  for (const g of r.grounds()) accepts[g.id] = null;
  const judge = c.cast.find((m) => m.id === c.judge.id)?.name ?? 'the trial judge';
  const issueName = (id: string) => c.issues.find((i) => i.id === id)?.name ?? id;
  const justice = (id: string) => (id === PLAYER ? 'You' : (JUSTICES.find((j) => j.id === id)?.name ?? id));

  const back = el('button', { class: 'hud__back', type: 'button', 'aria-label': 'Back to chambers' }, '‹');
  back.addEventListener('click', opts.onQuit);
  const menu = gameMenuButton({
    where: () => `${c.title} (appeal)`,
    help: ['Read what happened at the trial below, then say which grounds of appeal you accept.', 'You are one of three judges: the majority decides.'],
    leave: { label: 'Back to chambers', note: 'You can start this appeal again later.', go: opts.onQuit },
  });
  const sub = el('span', { class: 'hud__sub' }, 'Appeal from a trial below');
  const body = el('div', { class: 'board__content' });
  const foot = el('div', { class: 'moves__foot' });

  const below = r.below.state.trial?.verdict;
  const record = (): HTMLElement =>
    el(
      'section',
      { class: 'casefile' },
      el('p', { class: 'kicker' }, `Court of Appeal · from ${judge}’s trial`),
      el('h2', { class: 'casefile__charge' }, c.intake.charge),
      el('p', { class: 'casefile__summary' }, c.intake.summary),
      el('p', { class: 'casefile__summary' }, el('b', {}, `At trial: ${below?.label ?? ''}`), ` ${r.appellant === 'claim' ? (c.kind === 'criminal' ? 'The Crown' : 'The plaintiff') : c.kind === 'criminal' ? 'The accused' : 'The defendant'} appeals. With you: ${r.panel.map(justice).join(' and ')}.`),
      el('h3', { class: 'drawer__h' }, 'The record: how far each issue was proved'),
      el('ul', { class: 'proof-list' }, ...r.record().map((i) => proofRow(i.name, i.proof, i.bar, i.proof >= i.bar ? (i.proof === i.bar ? 'Proved, with nothing to spare' : `Proved, with ${i.proof - i.bar} to spare`) : `Not proved: short by ${i.bar - i.proof}`))),
    );

  const moves = (m: Record<string, number>): string =>
    Object.entries(m)
      .filter(([, d]) => Math.round(d) !== 0)
      .map(([id, d]) => `${issueName(id)} ${d > 0 ? '▲' : '▼'} ${Math.abs(Math.round(d))}`)
      .join(' · ');

  const drawVote = (): void => {
    const grounds = r.grounds();
    const ready = grounds.every((g) => accepts[g.id] !== null);
    body.replaceChildren(
      record(),
      el('h3', { class: 'drawer__h' }, 'The grounds of appeal'),
      el('p', { class: 'board__intro' }, 'For each ground: could this error have changed the result? Accepting any ground is a vote to allow the appeal. Your vote is one of three.'),
      ...grounds.map((g) => {
        const pick = (v: boolean) => {
          const b = el('button', { class: `move move--pick${accepts[g.id] === v ? ' move--on' : ''}`, type: 'button', 'aria-pressed': accepts[g.id] === v ? 'true' : 'false' }, v ? 'It could have changed the result' : 'It made no difference');
          b.addEventListener('click', () => {
            accepts[g.id] = v;
            drawVote();
          });
          return b;
        };
        const m = moves(g.moves);
        return el(
          'section',
          { class: 'bench-issue' },
          el('h3', { class: 'bench-issue__name' }, g.title),
          el('p', { class: 'bench-book__q' }, m ? `Without the error: ${m}` : 'Nothing to take out or put back: weigh it against the record above.'),
          el('div', { class: 'bench-issue__calls' }, pick(true), pick(false)),
        );
      }),
    );
    const vote = el('button', { class: 'btn btn--primary', type: 'button', disabled: !ready }, 'Cast your vote');
    vote.addEventListener('click', () => {
      r.vote(Object.fromEntries(grounds.map((g) => [g.id, !!accepts[g.id]])));
      opts.onFinish(r);
      drawResult();
    });
    numbered(body.querySelectorAll('.bench-issue__calls .move'));
    foot.replaceChildren(vote);
  };

  const drawResult = (): void => {
    const v = r.verdict!;
    sub.textContent = 'The court’s decision';
    // The other two justices give their votes aloud.
    playInTurn(voteKeys(v.votes, PLAYER, v.dissent));
    body.replaceChildren(
      el(
        'div',
        { class: 'bench-result__head' },
        el('span', { class: `stamp bench-stamp bench-stamp--${v.score.standing}` }, STANDING_WORD[v.score.standing] ?? v.score.standing),
        el('p', { class: 'bench-result__verdict' }, v.label),
        el('p', { class: 'chambers__sub' }, `${v.score.points} of ${c.difficulty * TUNING.pointsPerDifficulty} points · ${v.score.groundsRight} of ${v.score.grounds} ${v.score.grounds === 1 ? 'ground' : 'grounds'} called right`),
      ),
      votesView(v.votes, justice, v.dissent),
      el('p', { class: 'board__intro' }, v.score.result ? (v.score.standing === 'standing' ? 'Your vote got the result right, on every ground.' : 'The right result, but you misjudged a ground on the way.') : 'Your vote went against what the record shows.'),
      el('h3', { class: 'drawer__h' }, 'How much each error mattered'),
      el('ul', { class: 'bench-list' }, ...r.grounds().map((g) => el('li', {}, el('b', {}, g.title), el('span', { class: 'bench-list__why' }, STRENGTH_WORD[g.strength])))),
      ...(r.cumulative ? [el('p', { class: 'board__intro' }, r.strength === 'decisive' ? 'Taken together, the errors were decisive: they could have changed the result.' : 'Taken together, the errors were material: they mattered, but may not have changed the result.')] : []),
    );
    const done = el('button', { class: 'btn btn--primary', type: 'button' }, 'Back to chambers');
    done.addEventListener('click', opts.onQuit);
    foot.replaceChildren(done);
  };

  drawVote();
  root.replaceChildren(
    el(
      'div',
      { class: 'screen screen--set play bench' },
      backdrop(),
      el('header', { class: 'hud glass' }, back, el('div', { class: 'hud__title' }, el('h1', { class: 'hud__name' }, `${c.title} (appeal)`), sub), el('span', { class: 'hud__pill' }, 'Court of Appeal'), menu),
      el('section', { class: 'glass set__panel board-panel bench__panel', 'aria-label': 'The appeal' }, body, foot),
    ),
  );
  arrive(root.firstElementChild, `review:${c.id}`);
  window.scrollTo(0, 0);
}
