// A tiny case for engine tests. Not a real case: real cases live in cases/.
import type { CaseFile } from '../../game/rules/types.ts';

const L = (id: string, speaker: string, text: string) => ({ id, speaker, text });

export const MINI: CaseFile = {
  id: 'test-mini',
  title: 'R. v. Test',
  kind: 'criminal',
  court: 'provincial',
  playerParty: 'defence',
  path: 'defence',
  stage: 1,
  difficulty: 2,
  verdictBy: 'judge',
  intake: { charge: 'Mischief', summary: 'A window was broken.', client: 'accused', prepDays: 3 },
  cast: [
    { id: 'judge', name: 'Judge Test', role: 'Provincial Court judge' },
    { id: 'me', name: 'You', role: 'defence counsel' },
    { id: 'crown', name: 'Crown Test', role: 'Crown prosecutor' },
    { id: 'accused', name: 'Accused Test', role: 'the accused' },
    { id: 'eye', name: 'Eye Witness', role: 'neighbour' },
    { id: 'cop', name: 'Constable Test', role: 'police officer' },
    { id: 'pal', name: 'Pal Test', role: 'friend' },
  ],
  counsel: { player: 'me', opponent: 'crown' },
  judge: { id: 'judge', patience: 60, strictness: 0.5, errorRate: 0 },
  opponent: {
    id: 'crown',
    style: 'grinder',
    knows: [],
    themes: [
      { id: 'saw-him', label: 'She saw him', issues: ['identity'] },
      { id: 'meant-it', label: 'He meant it', issues: ['intent'] },
    ],
  },
  issues: [
    { id: 'identity', name: 'Identity', question: 'Was it the accused?', start: 70 },
    { id: 'intent', name: 'Intent', question: 'Was it on purpose?', start: 72 },
  ],
  investigation: {
    start: [],
    leads: [
      { id: 'pal', label: 'Find his friend', kind: 'interview', days: 1, teaser: 'He says he was out.', summary: 'His friend Pal backs him up.', reveals: [] },
      { id: 'get-receipt', label: 'Get the bar receipt', kind: 'records', days: 1, teaser: 'The bar keeps receipts.', summary: 'A receipt at 9:40 p.m.', requires: ['lead:pal'], reveals: ['ev:receipt'] },
      { id: 'glasses', label: 'Visit the neighbour', kind: 'scene', days: 1, teaser: 'See her porch.', summary: 'She wears thick glasses.', reveals: ['fact:glasses'] },
      { id: 'statement', label: 'Read her police statement', kind: 'records', days: 1, teaser: 'Disclosure.', summary: 'She wrote "a man".', reveals: ['ev:statement'] },
      { id: 'canvass', label: 'Canvass the street', kind: 'scene', days: 2, teaser: 'Maybe someone else saw.', summary: 'Nobody saw anything.', reveals: [], deadEnd: true },
    ],
  },
  motions: [
    { id: 'exclude-photo', label: 'Exclude the doorbell photo', argument: 'It was never disclosed properly.', requires: ['ev:statement'] },
  ],
  offer: { label: 'Plead to a lesser offence', terms: 'A fine.', pressure: { ids: ['ev:receipt', 'ev:statement'], needed: 2 } },
  theories: [
    {
      id: 'wrong-man',
      label: 'Wrong man',
      summary: 'He was somewhere else.',
      themes: [
        { id: 'dark', label: 'It was dark', issues: ['identity'] },
        { id: 'elsewhere', label: 'He was elsewhere', issues: ['identity'] },
        { id: 'accident', label: 'Accident', issues: ['intent'] },
      ],
    },
  ],
  witnesses: [
    {
      id: 'eye',
      calledBy: 'claim',
      sympathetic: true,
      composure: 60,
      credibility: 80,
      direct: [
        { id: 'eye-saw', topic: 'What she saw', lines: ['q-eye-saw', 'a-eye-saw'], effects: { identity: 6 } },
        { id: 'eye-heard', topic: 'What her son told her', lines: ['q-eye-heard', 'a-eye-heard'], effects: { identity: 8 }, objection: 'hearsay' },
      ],
      cross: [
        { id: 'eye-light', kind: 'question', topic: 'The porch light', lines: ['q-eye-light', 'a-eye-light'], effects: { identity: -5 } },
        { id: 'eye-glasses', kind: 'press', topic: 'Her glasses', lines: ['q-eye-glasses', 'a-eye-glasses'], effects: { identity: -10 }, composure: 70, requires: ['fact:glasses'] },
        { id: 'eye-statement', kind: 'impeach', topic: 'Her statement said "a man"', lines: ['q-eye-statement', 'a-eye-statement'], effects: { identity: -8 }, credibility: 40, after: 'said:eye-saw', requires: ['ev:statement'] },
      ],
      broken: { lines: ['a-eye-broken'], effects: { identity: -6 } },
    },
    {
      id: 'cop',
      calledBy: 'claim',
      sympathetic: false,
      composure: 80,
      credibility: 90,
      direct: [{ id: 'cop-arrest', topic: 'The arrest', lines: ['q-cop-arrest', 'a-cop-arrest'], effects: { intent: 5 } }],
      cross: [{ id: 'cop-guess', kind: 'question', topic: 'He guessed', lines: ['q-cop-guess', 'a-cop-guess'], effects: { intent: -6 } }],
    },
    {
      id: 'pal',
      calledBy: 'defence',
      sympathetic: false,
      composure: 50,
      credibility: 70,
      requires: ['lead:pal'],
      direct: [
        { id: 'pal-lead', topic: 'He was with you, right?', lines: ['q-pal-lead', 'a-pal-lead'], effects: { identity: -12 }, objection: 'leading', group: 'where' },
        { id: 'pal-where', topic: 'Where he was', lines: ['q-pal-where', 'a-pal-where'], effects: { identity: -9 }, group: 'where' },
      ],
      cross: [{ id: 'pal-friend', kind: 'question', topic: 'Best friends', lines: ['q-pal-friend', 'a-pal-friend'], effects: { identity: 4 } }],
    },
  ],
  evidence: [
    { id: 'photo', name: 'the doorbell photo', description: 'A blurry figure.', side: 'claim', through: ['cop'], effects: { identity: 4 }, excludedBy: 'exclude-photo' },
    { id: 'receipt', name: 'the bar receipt', description: 'Time-stamped 9:40 p.m.', side: 'defence', through: ['pal'], effects: { identity: -8 }, requires: ['ev:receipt'] },
  ],
  closing: [
    { id: 'c-dark', party: 'defence', label: 'The light was off', issue: 'identity', delta: -6, needs: ['said:eye-light'] },
    { id: 'c-receipt', party: 'defence', label: 'The receipt puts him across town', issue: 'identity', delta: -8, needs: ['exhibit:receipt'] },
    { id: 'c-accident', party: 'defence', label: 'It was an accident', issue: 'intent', delta: -6, needs: ['said:cop-guess'] },
    { id: 'k-saw', party: 'claim', label: 'She saw him', issue: 'identity', delta: 5, needs: ['said:eye-saw'] },
    { id: 'k-arrest', party: 'claim', label: 'He ran', issue: 'intent', delta: 4, needs: ['said:cop-arrest'] },
  ],
  lines: [
    L('q-eye-saw', 'crown', 'What did you see?'),
    L('a-eye-saw', 'eye', 'A man at the window.'),
    L('q-eye-heard', 'crown', 'What did your son tell you?'),
    L('a-eye-heard', 'eye', 'That it was the boy from number nine.'),
    L('q-eye-light', 'me', 'Was the porch light on?'),
    L('a-eye-light', 'eye', 'No, it was off.'),
    L('q-eye-glasses', 'me', 'You weren\'t wearing your glasses, were you?'),
    L('a-eye-glasses', 'eye', 'I... no.'),
    L('q-eye-statement', 'me', 'Your statement says "a man". Not him.'),
    L('a-eye-statement', 'eye', 'That is what I wrote.'),
    L('a-eye-broken', 'eye', 'I just assumed it was him.'),
    L('q-cop-arrest', 'crown', 'Tell us about the arrest.'),
    L('a-cop-arrest', 'cop', 'He ran when he saw us.'),
    L('q-cop-guess', 'me', 'You assumed he meant it?'),
    L('a-cop-guess', 'cop', 'It could have been an accident.'),
    L('q-pal-lead', 'me', 'He was with you all night, wasn\'t he?'),
    L('a-pal-lead', 'pal', 'Yes.'),
    L('q-pal-where', 'me', 'Where was he at ten?'),
    L('a-pal-where', 'pal', 'At the bar with me.'),
    L('q-pal-friend', 'crown', 'You\'re best friends?'),
    L('a-pal-friend', 'pal', 'Since grade two.'),
  ],
  memento: { id: 'test', name: 'A test', description: 'For tests.' },
};

export const FULL_PREP = { found: ['fact:glasses', 'ev:statement', 'lead:pal', 'ev:receipt'], theory: 'wrong-man', granted: [] };
export const EMPTY_PREP = { found: [], theory: 'wrong-man', granted: [] };

/** The same case at King's Bench, before a jury of three blocs. */
export const MINI_JURY: CaseFile = {
  ...MINI,
  id: 'test-mini-jury',
  court: 'kings-bench',
  stage: 3,
  verdictBy: 'jury',
  jury: {
    blocs: [
      { id: 'front', label: 'the retirees in the front row', size: 4, lean: 2, attention: 70, listens: ['identity'], traits: ['soft'] },
      { id: 'middle', label: 'the office workers', size: 5, lean: 0, attention: 55, listens: ['intent'], traits: ['practical'] },
      { id: 'back', label: 'the students in the back row', size: 3, lean: -2, attention: 40, listens: ['identity'], traits: ['restless', 'sceptical'] },
    ],
  },
};
