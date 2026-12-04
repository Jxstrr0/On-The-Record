// "Your career": the record so far, who remembers you, how you look in
// court, and moving the career between devices with a save code or a
// backup file. On the set: panels with tabs over the record wall in your
// office (game/ui/scene.ts), where every verdict hangs in a frame.

import { backupFileName, decodeSave, encodeSave, newCareer, tally } from '../rules/career.ts';
import { describeStanding, standings, type CaseFacts } from '../rules/memory.ts';
import { el } from './dom.ts';
import { loadCareer, loadedWords, loadSlot, saveCareer, started } from './save.ts';
import { setScene } from './scene.ts';

type CareerCase = CaseFacts & { cast?: { id: string; name: string }[]; memento?: { id: string } };
type Tab = 'record' | 'people' | 'look' | 'saves';
/** The tab showing, kept while the game is open. */
let shown: Tab = 'record';
/** Said once under "Load this career" after a career loads, then cleared. */
let justLoaded = '';

const OUTCOME = { win: 'Win', partial: 'Partial', loss: 'Loss' } as const;

/** Cast names for the standings list: the cases carry them. */
function castName(cases: CareerCase[], id: string): string {
  for (const c of cases) {
    const m = c.cast?.find((x) => x.id === id);
    if (m) return m.name;
  }
  return id;
}

export function renderCareer(root: HTMLElement, onBack: () => void, cases: CareerCase[] = []): void {
  const career = loadCareer();
  // The office, the camera on the record wall, every verdict framed on it.
  setScene({
    room: 'office',
    shot: 'record',
    path: career.path,
    stage: career.stage,
    tallFocus: 0.22,
    wideFocus: 0.32,
    record: career.record.map((e) => ({ title: e.title, outcome: e.outcome, label: e.label.replace(/[.!]$/, ''), memento: e.memento })),
    mementos: career.record.map((e) => cases.find((c) => c.id === e.caseId)?.memento?.id ?? e.memento),
  });
  // Who remembers you: every judge and rival met so far.
  const known = standings(career, cases);
  const remember = known.length
    ? el(
        'ul',
        { class: 'record-list' },
        ...known.map((s) => el('li', { class: 'record-row' }, el('span', { class: 'record-row__body' }, el('b', {}, castName(cases, s.id)), el('span', {}, s.kind === 'judge' ? 'Judge' : 'Opposing counsel'), el('span', { class: 'record-row__memento' }, describeStanding(s))))),
      )
    : el('p', { class: 'board__empty' }, 'Nobody yet. Judges and opposing counsel remember how you treat them, and who wins.');
  const t = tally(career);
  const code = encodeSave(career);

  const back = el('button', { class: 'hud__back', type: 'button', 'aria-label': 'Back' }, '‹');
  back.addEventListener('click', onBack);

  const record = career.record.length
    ? el(
        'ol',
        { class: 'record-list' },
        ...career.record
          .slice()
          .reverse()
          .map((e) =>
            el(
              'li',
              { class: 'record-row' },
              el('span', { class: `record-row__stamp record-row__stamp--${e.outcome}` }, OUTCOME[e.outcome]),
              el('span', { class: 'record-row__body' }, el('b', {}, e.title), el('span', {}, `${e.label.replace(/[.!]$/, '')} · ${e.points} points`), el('span', { class: 'record-row__memento' }, `For the office: ${e.memento.replace(/[.!]$/, '')}`)),
            ),
          ),
      )
    : el('p', { class: 'board__empty' }, 'No finished cases yet. Every verdict goes up on this wall, win or lose.');

  // ---- export ----
  const codeBox = el('textarea', { class: 'code', readonly: '', rows: '4', 'aria-label': 'Your save code', spellcheck: 'false' }) as HTMLTextAreaElement;
  codeBox.value = code;
  const copyNote = el('p', { class: 'saves__note', role: 'status' });
  const copy = el('button', { class: 'btn btn--primary', type: 'button' }, 'Copy the save code');
  copy.addEventListener('click', async () => {
    const done = 'Copied. Paste it into the game on your other device.';
    try {
      await navigator.clipboard.writeText(code);
      copyNote.textContent = done;
    } catch {
      // No clipboard permission (some browsers, private windows): copy the
      // selected text the old way, and only then ask the player to do it.
      codeBox.focus();
      codeBox.select();
      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      copyNote.textContent = copied ? done : 'This browser won’t let the game copy. The code is selected above: copy it from there.';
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
    // Say it happened, and where (playtest round 2, finding 33: the button gave no sign).
    copyNote.textContent = `Backup saved as ${a.download}, usually in your Downloads. To restore it, choose the file under "Load a career".`;
  });

  // ---- import ----
  const paste = el('textarea', { class: 'code', rows: '4', 'aria-label': 'Paste a save code', placeholder: 'OTR1:…', spellcheck: 'false' }) as HTMLTextAreaElement;
  const file = el('input', { type: 'file', accept: '.txt,text/plain', class: 'file' }) as HTMLInputElement;
  const importNote = el('p', { class: 'saves__note', role: 'status' }, justLoaded);
  justLoaded = '';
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
    // A code fills its own chair's slot; the other chair's career is untouched.
    const there = loadSlot(result.career.path);
    const chair = result.career.path === 'crown' ? 'Crown' : 'Defence';
    const ok =
      !started(there) ||
      window.confirm(`Replace your ${chair} career on this device (${there.record.length} finished case${there.record.length === 1 ? '' : 's'}) with the one in the code (${n} finished case${n === 1 ? '' : 's'})? Your other career is kept. This can’t be undone.`);
    if (!ok) return;
    saveCareer(result.career);
    justLoaded = loadedWords(result.career);
    renderCareer(root, onBack, cases);
  });

  // ---- start over ----
  const chairName = career.path === 'crown' ? 'Crown' : 'Defence';
  const restart = el('button', { class: 'btn btn--quiet', type: 'button' }, `Start the ${chairName} career over`);
  restart.addEventListener('click', () => {
    const ok = window.confirm(`Start your ${chairName} career over? Its record on this device is replaced; the other chair’s career is kept. Copy your save code first if you want to keep this one.`);
    if (!ok) return;
    saveCareer(newCareer(career.path));
    shown = 'record';
    onBack();
  });
  // How the player looks in the 3D courtroom (read by court-stage.ts).
  const LOOKS = [
    { id: 'player_a', label: 'Look A: long hair, blue shirt' },
    { id: 'player_b', label: 'Look B: short hair, dark suit' },
  ];
  const currentLook = (): string => {
    try {
      return localStorage.getItem('otr.look') === 'player_b' ? 'player_b' : 'player_a';
    } catch {
      return 'player_a';
    }
  };
  const lookButtons = LOOKS.map((l) => {
    const b = el(
      'button',
      { class: 'look', type: 'button', 'aria-pressed': String(currentLook() === l.id) },
      el('img', { src: `${import.meta.env.BASE_URL}looks/${l.id}.webp`, alt: '', width: '90', height: '98' }),
      el('span', {}, l.label),
    );
    b.addEventListener('click', () => {
      try {
        localStorage.setItem('otr.look', l.id);
      } catch {
        // Private mode: it just won't be remembered.
      }
      for (const o of lookButtons) o.setAttribute('aria-pressed', String(o === b));
    });
    return b;
  });
  const looks = el('div', { class: 'note-list' }, el('p', { class: 'board__intro' }, 'How you look in the courtroom. Your choice is kept on this device.'), el('div', { class: 'looks' }, ...lookButtons));

  const saves = el(
    'div',
    { class: 'note-list saves' },
    el('h2', { class: 'saves__h' }, 'Move to another device'),
    el('p', { class: 'saves__text' }, 'Your career is saved on this device. To play on another, copy this code and paste it there, or keep the backup file somewhere safe.'),
    codeBox,
    copy,
    copyNote,
    download,
    el('h2', { class: 'saves__h' }, 'Load a career'),
    el('p', { class: 'saves__text' }, 'Paste a save code, or pick a backup file.'),
    paste,
    file,
    load,
    importNote,
    el('h2', { class: 'saves__h' }, 'Start over'),
    el('p', { class: 'saves__text' }, 'A new career starts with an empty record, and you can pick the defence or the Crown again.'),
    restart,
  );

  const body = el('div', { class: 'board__content' });
  const tabs = el('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Your career' });
  const TABS: { id: Tab; label: string; content: HTMLElement }[] = [
    { id: 'record', label: 'Record', content: record },
    { id: 'people', label: 'People', content: remember },
    { id: 'look', label: 'Look', content: looks },
    { id: 'saves', label: 'Saves', content: saves },
  ];
  const show = () => {
    tabs.replaceChildren(
      ...TABS.map((t) => {
        const on = t.id === shown;
        const b = el('button', { class: `tabs__tab${on ? ' tabs__tab--on' : ''}`, type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false' }, t.label);
        b.addEventListener('click', () => {
          shown = t.id;
          show();
        });
        return b;
      }),
    );
    body.replaceChildren(TABS.find((t) => t.id === shown)!.content);
    body.scrollTop = 0;
  };
  show();

  root.replaceChildren(
    el(
      'div',
      { class: 'screen screen--set play career' },
      el(
        'header',
        { class: 'hud glass' },
        back,
        el('div', { class: 'hud__title' }, el('h1', { class: 'hud__name' }, 'Your career'), el('span', { class: 'hud__sub' }, `${career.path === 'crown' ? 'Crown' : 'Defence'} · stage ${career.stage}`)),
        el('span', { class: 'hud__pill' }, `${t.points} points`),
      ),
      el(
        'div',
        { class: 'career__tally glass' },
        el('span', {}, el('b', {}, String(t.wins)), ' won'),
        el('span', {}, el('b', {}, String(t.partials)), ' partial'),
        el('span', {}, el('b', {}, String(t.losses)), ' lost'),
      ),
      el('div', { class: 'set__window', 'aria-hidden': 'true' }),
      el('section', { class: 'glass set__panel board-panel', 'aria-label': 'Your career' }, tabs, body),
    ),
  );
}
