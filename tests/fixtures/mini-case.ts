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

/**
 * A tiny Court of Appeal file: the player argues for the appellant (claim)
 * against the Crown (the respondent, defence). Two grounds: a weak warning
 * about the eyewitness (new trial) and fresh evidence (acquittal), with two
 * witnesses heard only if the fresh-evidence application is granted.
 */
export const MINI_APPEAL: CaseFile = {
  id: 'test-mini-appeal',
  title: 'R. v. Test (appeal)',
  kind: 'criminal',
  court: 'appeal',
  playerParty: 'claim',
  path: 'shared',
  stage: 4,
  difficulty: 5,
  verdictBy: 'panel',
  intake: { charge: 'Appeal from a conviction for mischief', summary: 'Convicted on one eyewitness.', client: 'accused', prepDays: 4 },
  cast: [
    { id: 'cj', name: 'Justice Test', role: 'Chief Justice of Northmark' },
    { id: 'j2', name: 'Justice Two', role: 'Court of Appeal justice' },
    { id: 'j3', name: 'Justice Three', role: 'Court of Appeal justice' },
    { id: 'me', name: 'You', role: 'counsel for the appellant' },
    { id: 'crown', name: 'Crown Test', role: 'Crown counsel' },
    { id: 'accused', name: 'Accused Test', role: 'the appellant' },
    { id: 'pal', name: 'Pal Test', role: 'friend' },
    { id: 'cop', name: 'Constable Test', role: 'police officer' },
  ],
  counsel: { player: 'me', opponent: 'crown' },
  judge: { id: 'cj', patience: 60, strictness: 0.6, errorRate: 0 },
  opponent: {
    id: 'crown',
    style: 'technician',
    knows: ['fact:pal-known'],
    themes: [
      { id: 'harmless', label: 'The warning was enough', issues: ['identification'] },
      { id: 'diligence', label: 'The friend was always there to be found', issues: ['fresh'] },
    ],
  },
  issues: [
    { id: 'identification', name: 'The eyewitness warning', question: 'Did the trial judge fail to warn the jury about the eyewitness?', start: 50, remedy: { kind: 'new-trial' } },
    { id: 'fresh', name: 'Fresh evidence', question: 'Could the receipt have changed the verdict?', start: 30, remedy: { kind: 'acquittal' } },
  ],
  investigation: {
    start: [],
    leads: [
      { id: 'transcript', label: 'Read the charge to the jury', kind: 'records', days: 1, teaser: 'Forty pages.', summary: 'Two lines on the eyewitness, no more.', reveals: ['fact:charge-gap'] },
      { id: 'exhibits', label: 'Look at the trial exhibits', kind: 'records', days: 1, teaser: 'The photo.', summary: 'The photo is a blur.', reveals: ['fact:photo-blur'] },
      { id: 'pal', label: 'Find his friend', kind: 'interview', days: 2, teaser: 'He was never called.', summary: 'Pal kept the bar receipt.', reveals: ['ev:receipt'] },
      { id: 'trial-counsel', label: 'Call trial counsel', kind: 'interview', days: 1, teaser: 'Why no friend?', summary: 'She never heard of him.', reveals: [], deadEnd: true },
    ],
  },
  motions: [{ id: 'fresh', label: 'Admit fresh evidence', argument: 'The receipt could not have been found in time.', requires: ['ev:receipt'] }],
  theories: [
    {
      id: 'misdirection',
      label: 'The jury was never warned',
      summary: 'One eyewitness, two lines of warning.',
      themes: [
        { id: 'two-lines', label: 'Two lines of warning', issues: ['identification'] },
        { id: 'blur', label: 'A blurry photo', issues: ['identification'] },
      ],
    },
    {
      id: 'new-evidence',
      label: 'The receipt',
      summary: 'He was across town.',
      requires: ['ev:receipt'],
      themes: [
        { id: 'across-town', label: 'He was across town', issues: ['fresh'] },
        { id: 'warned', label: 'The jury was never warned', issues: ['identification'] },
      ],
    },
  ],
  witnesses: [
    {
      id: 'pal',
      calledBy: 'claim',
      sympathetic: false,
      composure: 60,
      credibility: 75,
      requires: ['granted:fresh'],
      direct: [{ id: 'pal-where', topic: 'Where he was', lines: ['q-pal-where', 'a-pal-where'], effects: { fresh: 14 } }],
      cross: [{ id: 'pal-late', kind: 'question', topic: 'Why only now?', lines: ['q-pal-late', 'a-pal-late'], effects: { fresh: -6 } }],
    },
    {
      id: 'cop',
      calledBy: 'defence',
      sympathetic: false,
      composure: 80,
      credibility: 80,
      requires: ['granted:fresh'],
      direct: [{ id: 'cop-known', topic: 'The friend was in the notes', lines: ['q-cop-known', 'a-cop-known'], effects: { fresh: -8 } }],
      cross: [{ id: 'cop-never', kind: 'question', topic: 'Nobody called him', lines: ['q-cop-never', 'a-cop-never'], effects: { fresh: 6 } }],
    },
  ],
  evidence: [],
  closing: [
    { id: 's-charge', party: 'claim', label: 'Two lines is no warning', issue: 'identification', delta: 12, needs: ['fact:charge-gap'] },
    { id: 's-photo', party: 'claim', label: 'The photo proves nothing', issue: 'identification', delta: 6, needs: ['fact:photo-blur'] },
    { id: 's-receipt', party: 'claim', label: 'The receipt puts him across town', issue: 'fresh', delta: 14, needs: ['said:pal-where'] },
    { id: 'r-harmless', party: 'defence', label: 'The rest of the case was strong', issue: 'identification', delta: -8, needs: [] },
    { id: 'r-diligence', party: 'defence', label: 'He could have been found', issue: 'fresh', delta: -8, needs: ['fact:pal-known'] },
  ],
  panel: {
    justices: [
      { id: 'cj', lean: 0, listens: ['identification'], dissent: ['d-cj'] },
      { id: 'j2', lean: -2, listens: ['identification'], dissent: ['d-j2'] },
      { id: 'j3', lean: 2, listens: ['fresh'], dissent: ['d-j3'] },
    ],
    questions: [
      {
        id: 'q-elsewhere',
        justice: 'j2',
        after: 's-charge',
        lines: ['q2-elsewhere'],
        answers: [
          { id: 'whole', label: 'The whole charge has nothing more', lines: ['a-whole'], effects: { identification: 5 }, needs: ['fact:charge-gap'], sway: 2 },
          { id: 'photo', label: 'Point to the photo instead', lines: ['a-photo'], effects: { identification: 4 }, needs: ['fact:photo-blur'], sway: 1 },
          { id: 'concede', label: 'Concede there was a warning', lines: ['a-concede'], effects: { identification: -3 }, sway: 1 },
        ],
      },
      {
        id: 'q-strong',
        justice: 'cj',
        after: 'r-harmless',
        lines: ['qcj-strong'],
        answers: [
          { id: 'notes', label: 'The officer\'s notes', lines: ['a-notes'], effects: { identification: -4 }, needs: ['fact:pal-known'], sway: 2 },
          { id: 'trust', label: 'Trust the jury', lines: ['a-trust'], effects: { identification: 2 } },
        ],
      },
    ],
  },
  lines: [
    L('q-pal-where', 'me', 'Where was he at ten?'),
    L('a-pal-where', 'pal', 'At the bar with me. I kept the receipt.'),
    L('q-pal-late', 'crown', 'Why only now?'),
    L('a-pal-late', 'pal', 'Nobody asked me.'),
    L('q-cop-known', 'crown', 'Was the friend in your notes?'),
    L('a-cop-known', 'cop', 'Page two.'),
    L('q-cop-never', 'me', 'And nobody called him?'),
    L('a-cop-never', 'cop', 'No.'),
    L('q2-elsewhere', 'j2', 'Counsel, didn\'t the judge come back to the eyewitness later in the charge?'),
    L('a-whole', 'me', 'No, Justice. I have read every page. Two lines, and that is all.'),
    L('a-photo', 'me', 'Whatever the charge said, the photo was a blur.'),
    L('a-concede', 'me', 'She did, briefly.'),
    L('qcj-strong', 'cj', 'Strong how, counsel?'),
    L('a-notes', 'crown', 'The officer\'s notes named the friend. The defence could have called him.'),
    L('a-trust', 'crown', 'The jury heard it all.'),
    L('d-cj', 'cj', 'I would decide this differently.'),
    L('d-j2', 'j2', 'I respectfully disagree.'),
    L('d-j3', 'j3', 'I would have gone the other way.'),
  ],
  memento: { id: 'test-appeal', name: 'A test', description: 'For tests.' },
};
