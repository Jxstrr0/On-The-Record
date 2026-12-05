// Filled in by vite.config.ts from the VERSION file.
declare const __GAME_VERSION__: string;

// Each case's card, made from the case files at build time (the case-cards
// plugin in vite.config.ts). `file` is where the full case is, as the glob in
// game/cases.ts names it.
declare module 'virtual:otr-case-cards' {
  const cards: { file: string; meta: import('./rules/meta.ts').AnyMeta }[];
  export default cards;
}
