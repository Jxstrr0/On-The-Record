// "Your career": the record so far, and moving it between devices with a
// save code or a backup file.

import { backupFileName, decodeSave, encodeSave, newCareer, tally } from '../rules/career.ts';
import { describeStanding, standings, type CaseFacts } from '../rules/memory.ts';
import { el } from './dom.ts';
import { loadCareer, saveCareer } from './save.ts';

const OUTCOME = { win: 'Win', partial: 'Partial', loss: 'Loss' } as const;

/** Cast names for the standings list: the cases carry them. */
function castName(cases: (CaseFacts & { cast?: { id: string; name: string }[] })[], id: string): string {
  for (const c of cases) {
    const m = c.cast?.find((x) => x.id === id);
    if (m) return m.name;
  }
  return id;
}

export function renderCareer(root: HTMLElement, onBack: () => void, cases: (CaseFacts & { cast?: { id: string; name: string }[] })[] = []): void {
  const career = loadCareer();
  // Who remembers you: every judge and rival met so far.
  const known = standings(career, cases);
  const remember = known.length
    ? el(
        'ul',
        { class: 'record' },
        ...known.map((s) => el('li', {}, el('strong', {}, castName(cases, s.id)), ` · ${s.kind === 'judge' ? 'Judge' : 'Opposing counsel'}`, el('br'), el('span', { class: 'muted' }, describeStanding(s)))),
      )
    : el('p', { class: 'muted' }, 'Nobody yet. Judges and opposing counsel remember how you treat them, and who wins.');
  const t = tally(career);
  const code = encodeSave(career);

  const back = el('button', { class: 'bar__back', type: 'button', 'aria-label': 'Back to the title' }, '‹');
  back.addEventListener('click', onBack);

  const record = career.record.length
    ? el(
        'ul',
        { class: 'record' },
        ...career.record.map((e) =>
          el('li', {}, el('strong', {}, e.title), ` · ${OUTCOME[e.outcome]} · ${e.points} points`, el('br'), el('span', { class: 'muted' }, `${e.label.replace(/[.!]$/, '')}. For the office: ${e.memento.replace(/[.!]$/, '')}.`)),
        ),
      )
    : el('p', { class: 'muted' }, 'No finished cases yet.');

  // ---- export ----
  const codeBox = el('textarea', { class: 'code', readonly: '', rows: '4', 'aria-label': 'Your save code', spellcheck: 'false' }) as HTMLTextAreaElement;
  codeBox.value = code;
  const copyNote = el('p', { class: 'muted', role: 'status' });
  const copy = el('button', { class: 'btn btn--primary', type: 'button' }, 'Copy the save code');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code);
      copyNote.textContent = 'Copied. Paste it into the game on your other device.';
    } catch {
      codeBox.select();
      copyNote.textContent = 'Select the code above and copy it.';
    }
  });
  const download = el('button', { class: 'btn', type: 'button' }, 'Download a backup file');
  download.addEventListener('click', () => {
    const blob = new Blob([`${code}\n`], { type: 'text/plain' });
    const a = el('a', { href: URL.createObjectURL(blob), download: backupFileName(new Date().toISOString()) }) as HTMLAnchorElement;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  // ---- import ----
  const paste = el('textarea', { class: 'code', rows: '4', 'aria-label': 'Paste a save code', placeholder: 'OTR1:…', spellcheck: 'false' }) as HTMLTextAreaElement;
  const file = el('input', { type: 'file', accept: '.txt,text/plain', class: 'file' }) as HTMLInputElement;
  const importNote = el('p', { role: 'status' });
  const load = el('button', { class: 'btn', type: 'button' }, 'Load this career');
  file.addEventListener('change', async () => {
    const f = file.files?.[0];
    if (f) paste.value = (await f.text()).trim();
  });
  load.addEventListener('click', () => {
    const result = decodeSave(paste.value);
    if (!result.ok) {
      importNote.textContent = result.reason;
      return;
    }
    const n = result.career.record.length;
    const ok = window.confirm(`Replace the career on this device with the one in the code (${n} finished case${n === 1 ? '' : 's'})? This can’t be undone.`);
    if (!ok) return;
    saveCareer(result.career);
    renderCareer(root, onBack);
  });

  // ---- start over ----
  const restart = el('button', { class: 'btn btn--quiet', type: 'button' }, 'Start a new career');
  restart.addEventListener('click', () => {
    const ok = window.confirm('Start a new career? Your record on this device is replaced. Copy your save code first if you want to keep it.');
    if (!ok) return;
    saveCareer(newCareer());
    onBack();
  });
  const fresh = el(
    'section',
    { class: 'card stack' },
    el('h2', { class: 'section' }, 'Start over'),
    el('p', { class: 'muted' }, 'A new career starts with an empty record, and you can pick the defence or the Crown again.'),
    restart,
  );

  root.replaceChildren(
    el(
      'div',
      { class: 'screen' },
      el('header', { class: 'bar' }, back, el('div', { class: 'bar__title' }, el('span', { class: 'bar__case' }, 'Your career'), el('span', { class: 'bar__step' }, 'Record and saves'))),
      el(
        'main',
        { class: 'body' },
        el(
          'section',
          { class: 'card' },
          el('p', { class: 'kicker' }, `${career.path === 'crown' ? 'Crown' : 'Defence'} · stage ${career.stage}`),
          el('h2', {}, `${t.wins} won · ${t.partials} partial · ${t.losses} lost`),
          el('p', {}, `${t.points} record points`),
          record,
        ),
        el('section', { class: 'card' }, el('h2', { class: 'section' }, 'Who remembers you'), remember),
        el(
          'section',
          { class: 'card stack' },
          el('h2', { class: 'section' }, 'Move to another device'),
          el('p', { class: 'muted' }, 'Your career is saved on this device. To play on another, copy this code and paste it there, or keep the backup file somewhere safe.'),
          codeBox,
          copy,
          copyNote,
          download,
        ),
        el(
          'section',
          { class: 'card stack' },
          el('h2', { class: 'section' }, 'Load a career'),
          el('p', { class: 'muted' }, 'Paste a save code, or pick a backup file.'),
          paste,
          file,
          load,
          importNote,
        ),
        fresh,
      ),
    ),
  );
  window.scrollTo(0, 0);
}
