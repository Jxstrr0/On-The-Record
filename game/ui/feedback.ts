// The Feedback form: a player writes a note without leaving the game, and it
// is emailed to Kelbo through Longlight's contact-form Worker (Kelbo's pick,
// 5 December 2026), the same one behind "Say hello" on longlight.games
// (Kelbo.Website .github/worker/contact-form.js). Its emails say they came
// from On the Record.
//
// - Opened from the home menu, the docket and the verdict (`openFeedback`).
// - With the player's say-so (a box, ticked to start with, that shows exactly
//   what goes), the note carries where they are in the game, the build, the
//   screen size and the main settings, so a bug can be found again. Never a
//   save code, and nothing else from the device.
// - Cloudflare Turnstile, the free "I'm human" check, keeps bots out. Its
//   script loads only when the form opens; the page policy allows it
//   (scripts/page-policy.mjs). Its site key is public by design; the secret
//   lives only in the Worker's settings.
// - A hidden "botcheck" box people never see: bots tick it, and the Worker
//   quietly drops those.

import { loadCareer } from './save.ts';
import { ON_ITCH } from './on-itch.ts';
import { tally } from '../rules/career.ts';
import { settings, TEXT_SIZES } from '../settings.ts';
import { el } from './dom.ts';

const WORKER = 'https://contact.longlight.games/';
const SITE_KEY = '0x4AAAAAAF8TjzY_AMHXltSb';
const TURNSTILE = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
/** The Worker takes 5,000 characters; the note keeps room for the details under it. */
const NOTE_MAX = 4000;
const NAME_MAX = 100;
const EMAIL_MAX = 200;

const KINDS = [
  { id: 'bug', label: 'Something’s wrong' },
  { id: 'idea', label: 'An idea' },
  { id: 'liked', label: 'Something I liked' },
] as const;

interface Turnstile {
  render(el: HTMLElement, opts: Record<string, unknown>): string;
  reset(id?: string): void;
  remove(id?: string): void;
}

let loader: Promise<Turnstile> | null = null;

/** Load Cloudflare's human check once. Rejects if it can't load (offline, blocked). */
function loadTurnstile(): Promise<Turnstile> {
  const ready = (): Turnstile | undefined => (window as unknown as { turnstile?: Turnstile }).turnstile;
  loader ??= new Promise<Turnstile>((resolve, reject) => {
    const have = ready();
    if (have) return resolve(have);
    const s = document.createElement('script');
    s.src = TURNSTILE;
    s.async = true;
    const fail = (): void => {
      loader = null;
      s.remove();
      reject(new Error('The human check did not load'));
    };
    const timer = window.setTimeout(fail, 20000);
    s.addEventListener('load', () => {
      window.clearTimeout(timer);
      const t = ready();
      if (t) resolve(t);
      else fail();
    });
    s.addEventListener('error', () => {
      window.clearTimeout(timer);
      fail();
    });
    document.head.append(s);
  });
  return loader;
}

/** The details sent with a note when the player allows it, one per line. */
export function feedbackDetails(where: string): string[] {
  const out = [`Where: ${where}`];
  try {
    const career = loadCareer();
    const t = tally(career);
    const n = career.record.length;
    out.push(`Career: ${career.path === 'crown' ? 'Crown' : 'Defence'}, stage ${career.stage}, ${n} ${n === 1 ? 'case' : 'cases'} on the record (${t.wins} won, ${t.partials} partial, ${t.losses} lost)`);
  } catch {
    // No career yet, or storage is off: nothing to add.
  }
  const touch = window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse';
  out.push(`Screen: ${window.innerWidth}×${window.innerHeight} at ${Math.round(window.devicePixelRatio * 100) / 100}x, ${touch}`);
  const text = TEXT_SIZES.find((s) => s.scale === settings.textScale)?.label ?? 'Standard';
  out.push(`Settings: 3D ${settings.view3d ? 'on' : 'off'}, voices ${settings.sound ? 'on' : 'off'}, text ${text}${settings.allLines ? ', all lines' : ''}`);
  out.push(`Browser: ${navigator.userAgent.slice(0, 200)}`);
  return out;
}

/** The message the Worker emails: the kind and build first, the details if allowed, then the note. */
export function feedbackMessage(kind: string, note: string, version: string, details: string[] | null): string {
  return [`Kind: ${kind}`, `Build: ${version}`, ...(details ?? []), '', note.trim()].join('\n');
}

let open: HTMLDialogElement | null = null;

/**
 * Open the Feedback form over whatever is on screen. `where` says where the
 * player is ("Home", "Your docket", "R. v. Dupuis · Verdict").
 */
/** The itch copy: the form's check only runs on the game's own address, so point to the itch page's comments. */
function itchFeedback(): void {
  const ok = el('button', { class: 'btn btn--primary', type: 'button' }, 'Close');
  const dialog = el(
    'dialog',
    { class: 'feedback', 'aria-labelledby': 'fb-title' },
    el('h2', { id: 'fb-title' }, 'Feedback'),
    el('p', {}, 'In this copy, leave your note in the comments under the game on its itch.io page. Every comment gets read.'),
    el('p', {}, 'The form with screenshots and details is in the copy at ontherecord.longlight.games.'),
    el('div', { class: 'feedback__actions' }, ok),
  ) as HTMLDialogElement;
  document.body.append(dialog);
  open = dialog;
  dialog.addEventListener('close', () => {
    dialog.remove();
    open = null;
  });
  ok.addEventListener('click', () => dialog.close());
  dialog.showModal();
}

export function openFeedback(where: string): void {
  if (open) return;
  if (ON_ITCH) return itchFeedback();
  const version = __GAME_VERSION__;
  const details = feedbackDetails(where);

  const kindName = 'fb-kind';
  const kinds = el(
    'fieldset',
    { class: 'feedback__kinds' },
    el('legend', {}, 'What is it about?'),
    ...KINDS.map((k, i) =>
      el('label', { class: 'feedback__kind' }, el('input', { type: 'radio', name: kindName, value: k.id, checked: i === 0 }), el('span', {}, k.label)),
    ),
  );
  const note = el('textarea', { id: 'fb-note', name: 'note', rows: '5', maxlength: String(NOTE_MAX), required: true, placeholder: 'What happened, or what would you change?' }) as HTMLTextAreaElement;
  const count = el('span', { class: 'feedback__count', 'aria-live': 'off' }, `0 / ${NOTE_MAX}`);
  note.addEventListener('input', () => (count.textContent = `${note.value.length} / ${NOTE_MAX}`));
  const name = el('input', { id: 'fb-name', name: 'name', type: 'text', maxlength: String(NAME_MAX), autocomplete: 'nickname', placeholder: 'Optional' }) as HTMLInputElement;
  const email = el('input', { id: 'fb-email', name: 'email', type: 'email', maxlength: String(EMAIL_MAX), autocomplete: 'email', placeholder: 'Only if you’d like a reply' }) as HTMLInputElement;
  const include = el('input', { id: 'fb-include', type: 'checkbox', checked: true }) as HTMLInputElement;
  const shown = el('pre', { class: 'feedback__details' }, [`Build: ${version}`, ...details].join('\n'));
  // Bots fill in every box; people never see this one.
  const trap = el('input', { name: 'botcheck', type: 'checkbox', tabindex: '-1', autocomplete: 'off' }) as HTMLInputElement;
  const check = el('div', { class: 'feedback__check' }, el('p', { class: 'feedback__hint' }, 'Loading the “I’m human” check…'));
  const status = el('p', { class: 'feedback__status', role: 'status' });
  const send = el('button', { class: 'btn btn--primary', type: 'submit' }, 'Send');
  const cancel = el('button', { class: 'btn', type: 'button' }, 'Close');

  const form = el(
    'form',
    { class: 'feedback__form', novalidate: true },
    el('h2', { class: 'feedback__title', id: 'fb-title' }, 'Send feedback'),
    el('p', { class: 'feedback__lead' }, 'A bug, an idea, a case you loved: Kelbo reads every note.'),
    kinds,
    el('label', { class: 'feedback__label', for: 'fb-note' }, 'Your note'),
    note,
    count,
    el('div', { class: 'feedback__row' }, el('div', {}, el('label', { class: 'feedback__label', for: 'fb-name' }, 'Your name'), name), el('div', {}, el('label', { class: 'feedback__label', for: 'fb-email' }, 'Email'), email)),
    el('label', { class: 'feedback__include' }, include, el('span', {}, 'Include where I am in the game, so a bug can be found again')),
    el('details', { class: 'feedback__what' }, el('summary', {}, 'What’s sent with it'), shown),
    el('div', { class: 'feedback__trap', 'aria-hidden': 'true' }, el('label', {}, 'Leave this empty', trap)),
    check,
    status,
    el('div', { class: 'feedback__actions' }, send, cancel),
  );
  include.addEventListener('change', () => (shown.textContent = [`Build: ${version}`, ...(include.checked ? details : [])].join('\n')));

  const dialog = el('dialog', { class: 'feedback', 'aria-labelledby': 'fb-title' }, form) as HTMLDialogElement;
  document.body.append(dialog);
  open = dialog;

  let widget: string | undefined;
  let token = '';
  let turnstile: Turnstile | null = null;
  const close = (): void => {
    if (widget && turnstile) turnstile.remove(widget);
    dialog.close();
  };
  dialog.addEventListener('close', () => {
    dialog.remove();
    open = null;
  });
  cancel.addEventListener('click', close);

  loadTurnstile().then(
    (t) => {
      if (!dialog.isConnected) return;
      turnstile = t;
      check.replaceChildren();
      widget = t.render(check, {
        sitekey: SITE_KEY,
        theme: 'auto',
        size: 'flexible',
        callback: (tk: string) => (token = tk),
        'expired-callback': () => (token = ''),
        'error-callback': () => {
          token = '';
        },
      });
    },
    () => {
      check.replaceChildren(el('p', { class: 'feedback__hint' }, 'The “I’m human” check didn’t load. Check your connection, then close this and try again.'));
    },
  );

  let sending = false;
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (sending) return;
    const text = note.value.trim();
    if (!text) {
      status.textContent = 'Please write a note first.';
      note.focus();
      return;
    }
    if (!token) {
      status.textContent = 'Please finish the “I’m human” check above Send.';
      return;
    }
    const kind = KINDS.find((k) => k.id === (form.querySelector<HTMLInputElement>(`input[name="${kindName}"]:checked`)?.value ?? 'bug'))?.label ?? KINDS[0].label;
    const body = new FormData();
    body.append('name', name.value.trim() || 'A player');
    body.append('email', email.value.trim());
    body.append('message', feedbackMessage(kind, text, version, include.checked ? details : null));
    body.append('cf-turnstile-response', token);
    if (trap.checked) body.append('botcheck', 'on');
    sending = true;
    send.disabled = true;
    status.textContent = 'Sending…';
    fetch(WORKER, { method: 'POST', body, headers: { Accept: 'application/json' } })
      .then((r) => r.json().catch(() => ({ success: false })) as Promise<{ success?: boolean; message?: string }>)
      .then(
        (out) => {
          if (out.success) {
            form.replaceChildren(
              el('h2', { class: 'feedback__title', id: 'fb-title' }, 'Thank you'),
              el('p', { class: 'feedback__lead' }, 'Your note is on its way to Kelbo.'),
              el('div', { class: 'feedback__actions' }, cancel),
            );
            cancel.textContent = 'Back to the game';
            cancel.focus();
            return;
          }
          // The Worker's answer is always one of its own fixed sentences.
          status.textContent = out.message ?? 'That didn’t send. Please try again in a minute.';
        },
        () => {
          status.textContent = 'That didn’t send. Check your connection and try again.';
        },
      )
      .finally(() => {
        sending = false;
        send.disabled = false;
        // A pass works once: get a fresh one for another try.
        token = '';
        if (widget && turnstile && dialog.isConnected) turnstile.reset(widget);
      });
  });

  dialog.showModal();
  note.focus();
}
