// Stock courtroom lines the engine speaks for any character: objections,
// rulings, recesses. Each gets a line id of its own so every character can
// later have these voiced once and reused in every case.

import type { Ground } from './types.ts';

export const GROUND_LABEL: Record<Ground, string> = {
  hearsay: 'Hearsay',
  relevance: 'Relevance',
  leading: 'Leading',
  speculation: 'Speculation',
};

export const GROUNDS: Ground[] = ['hearsay', 'relevance', 'leading', 'speculation'];

export const STOCK = {
  object: (ground: Ground): string => `Objection, Your Honour. ${GROUND_LABEL[ground]}.`,
  sustained: 'Sustained. The witness will not answer that.',
  overruled: 'Overruled. The witness may answer.',
  recess: 'We will take fifteen minutes. The witness may step down.',
  hold: "I've told you what I know.",
  rested: (who: string): string => `${who} has nothing further at this stage.`,
  callWitness: (name: string): string => `I call ${name}.`,
  noFurther: 'Nothing further for this witness.',
  cutOff: "Counsel, I've heard enough on that. Move along.",
} as const;

/** Line id for a stock line, so voice sheets can list them per character. */
export function stockId(speaker: string, key: string): string {
  return `stock.${speaker}.${key}`;
}

/**
 * Keys for the stock lines whose words change with the case, so each wording
 * has its own id (and its own voice file): calling a witness names them, and
 * resting names the side ("The Crown", "The defence", ...).
 */
export const STOCK_KEY = {
  call: (witnessId: string): string => `call.${witnessId}`,
  rest: (partyName: string): string => `rest.${partyName.replace(/^The /, '').toLowerCase()}`,
} as const;
