// The itch.io copy (1.6.1.0, Kelbo, 9 December 2026). itch plays the
// uploaded build from its own address (html-classic.itch.zone) inside a
// frame on the game's itch page. There the Supporter sign-in can't reach (no
// cookies in another site's frame), the feedback form's "I'm human" check
// only runs on the game's own address, and the studio's support links would
// sit beside itch's own Support button, so those step aside: feedback goes in
// the itch page's comments instead. Saves there are kept apart from
// ontherecord.longlight.games; a backup code or cloud backup moves a career.
export const ON_ITCH =
  typeof location !== 'undefined' && /(^|\.)(itch\.zone|itch\.io|hwcdn\.net)$/.test(location.hostname);
