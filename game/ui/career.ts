// "Your career": the record so far, who remembers you, how you look in
// court, and the Saves tab: what is on this phone, the backup code (and
// file), cloud backup (game/ui/cloud.ts) and starting over. On the set: panels with tabs over the record wall in your
// office (game/ui/scene.ts), where every verdict hangs in a frame.

import { backupFileName, decodeSave, encodeSave, newCareer, tally, type Career } from '../rules/career.ts';
import { ON_ITCH } from './on-itch.ts';
import { showCloudCode } from './cloud.ts';
import { cloudRestoreBlock, copyWords } from './cloud-restore.ts';
import { describeStanding, standings, type CaseFacts } from '../rules/memory.ts';
import { ask } from './dialog.ts';
import { arrive, el, keepFocus } from './dom.ts';
import { gameMenuButton } from './game-menu.ts';
import { lookPanel } from './look-picker.ts';
import { cloud, cloudCopy, loadCareer, loadedWords, loadSlot, saveCareer, slotSummaries, started } from './save.ts';
import { setScene } from './scene.ts';

type CareerCase = CaseFacts & { cast?: { id: string; name: string }[]; memento?: { id: string } };
type Tab = 'record' | 'people' | 'look' | 'saves';
/** The tab showing, kept while the game is open. */
let shown: Tab = 'record';
/** Open Your career on the Saves tab next time (the Saves card in Settings, game/ui/home.ts). */
export function openOnSaves(): void {
  shown = 'saves';
}
/** Said once under "Load this career" after a career loads, then cleared. */
let justLoaded = '';
/** The same, under "Restore from cloud". */
let justCloud = '';

const OUTCOME = { win: 'Win', partial: 'Partial', loss: 'Loss' } as const;

/** Cast names for the standings list: the cases carry them. */
function castName(cases: CareerCase[], id: string): string {
  for (const c of cases) {
    const m = c.cast?.find((x) => x.id === id);
    if (m) return m.name;
  }
  return id;
}

export function renderCareer(root: HTMLElement, onBack: () => void, cases: CareerCase[] = [], chapters: (career: Career) => { title: string; entries: Career['record'] }[] = () => []): void {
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
  const menu = gameMenuButton({
    where: () => 'Your career',
    help: ['Every verdict goes on your record, and record points decide promotions.', 'Your save codes are here too: copy one now and then, or switch on cloud backup.'],
    leave: { label: 'Back', note: 'Your career is saved as you play.', go: onBack },
  });

  const recordRows = (entries: Career['record']): HTMLElement =>
    el(
      'ol',
      { class: 'record-list' },
      ...entries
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
    );
  // Past the first stage the record is long, so it's split by job, the latest first.
  // Anything no stage claims (a file that has since left the game) goes last.
  const parts = chapters(career).reverse();
  const loose = career.record.filter((e) => !parts.some((p) => p.entries.includes(e)));
  const record = !career.record.length
    ? el('p', { class: 'board__empty' }, 'No finished cases yet. Every verdict goes up on this wall, win or lose.')
    : parts.length < 2
      ? recordRows(career.record)
      : el(
          'div',
          { class: 'record-chapters' },
          ...[...parts, ...(loose.length ? [{ title: 'Other cases', entries: loose }] : [])].flatMap((p) => [el('h2', { class: 'record-chapters__h' }, p.title, el('span', {}, `${p.entries.filter((e) => e.outcome === 'win').length} of ${p.entries.length} won`)), recordRows(p.entries)]),
        );

  // ---- export ----
  const codeBox = el('textarea', { class: 'code', readonly: '', rows: '3', 'aria-label': 'Your save code', spellcheck: 'false' }) as HTMLTextAreaElement;
  codeBox.value = code;
  const copyNote = el('p', { class: 'saves__note', role: 'status' });
  const copy = el('button', { class: 'btn btn--primary', type: 'button' }, 'Copy the code');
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
  const download = el('button', { class: 'btn', type: 'button' }, 'Save a backup file');
  download.addEventListener('click', () => {
    const blob = new Blob([`${code}\n`], { type: 'text/plain' });
    const a = el('a', { href: URL.createObjectURL(blob), download: backupFileName(new Date().toISOString()) }) as HTMLAnchorElement;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    // Say it happened, and where (playtest round 2, finding 33: the button gave no sign).
    copyNote.textContent = `Backup saved as ${a.download}, usually in your Downloads. To restore it, pick the file below.`;
  });

  // ---- import ----
  const paste = el('textarea', { class: 'code', rows: '3', 'aria-label': 'Paste a save code', placeholder: 'OTR1:…', spellcheck: 'false' }) as HTMLTextAreaElement;
  const file = el('input', { type: 'file', accept: '.txt,text/plain', class: 'file', 'aria-label': 'Or pick a backup file' }) as HTMLInputElement;
  const importNote = el('p', { class: 'saves__note', role: 'status' }, justLoaded);
  justLoaded = '';
  const load = el('button', { class: 'btn', type: 'button' }, 'Load this career');
  file.addEventListener('change', async () => {
    const f = file.files?.[0];
    if (f) paste.value = (await f.text()).trim();
  });
  load.addEventListener('click', async () => {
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
      (await ask({ title: `Replace your ${chair} career?`, text: `The one on this device (${there.record.length} finished case${there.record.length === 1 ? '' : 's'}) is replaced by the one in the code (${n} finished case${n === 1 ? '' : 's'}). Your other career is kept. This can’t be undone.`, yes: 'Replace it', no: 'Keep mine' }));
    if (!ok) return;
    saveCareer(result.career);
    justLoaded = loadedWords(result.career);
    renderCareer(root, onBack, cases, chapters);
  });

  // ---- start over ----
  const chairName = career.path === 'crown' ? 'Crown' : 'Defence';
  const restart = el('button', { class: 'btn btn--quiet', type: 'button' }, `Start the ${chairName} career over`);
  restart.addEventListener('click', async () => {
    const ok = await ask({ title: `Start your ${chairName} career over?`, text: 'Its record on this device is replaced; the other chair’s career is kept. Copy your backup code first if you want to keep this one.', yes: 'Start over', no: 'Keep my career' });
    if (!ok) return;
    saveCareer(newCareer(career.path));
    shown = 'record';
    onBack();
  });
  // How the player looks in the 3D courtroom (game/looks.ts, read by court-stage.ts).
  const looks = lookPanel();

  // ---- on this phone ----
  const chairLine = (sum: ReturnType<typeof slotSummaries>[number]) => {
    const name = sum.path === 'crown' ? 'Crown' : 'Defence';
    const what = !sum.started ? 'not started' : sum.finished === 0 ? 'no finished cases yet' : `${sum.finished} finished case${sum.finished === 1 ? '' : 's'}`;
    return el('li', {}, el('b', {}, name), ` · ${what}${sum.inProgress ? ', a case open' : ''}${sum.path === career.path ? ' (in play)' : ''}`);
  };
  const phone = el('ul', { class: 'saves__chairs' }, ...slotSummaries().map(chairLine));

  // ---- cloud backup ----
  const cloudBox = el('div', { class: 'saves__cloud' });
  const cloudHead = el('h2', { class: 'saves__h' });
  const [cloudFind, cloudRestore, cloudNote] = cloudRestoreBlock((words) => {
    justCloud = words;
    renderCareer(root, onBack, cases, chapters);
  }, justCloud);
  justCloud = '';
  const drawCloud = () => {
    const c = cloud.state;
    cloudHead.replaceChildren('Cloud backup', el('span', { class: 'saves__status' }, cloud.status()));
    if (cloud.restoreOnly) {
      // The itch.io copy: no switch, no code, no Back up now. Restore from cloud is below.
      cloudBox.replaceChildren(el('p', { class: 'saves__text' }, cloud.info()));
      return;
    }
    const sw = el('button', { class: 'switch', type: 'button', role: 'switch', 'aria-checked': String(c.on), 'aria-labelledby': 'cloud-sw' }, el('span', { class: 'switch__knob' }));
    sw.addEventListener('click', () => cloud.setOn(!cloud.state.on));
    const parts: HTMLElement[] = [el('div', { class: 'setting setting--switch' }, el('div', {}, el('span', { class: 'setting__label', id: 'cloud-sw' }, 'Back up to the cloud'), el('span', { class: 'setting__help' }, cloud.info())), sw)];
    if (c.code) {
      const shown = showCloudCode(c.code);
      const copyNote2 = el('p', { class: 'saves__note', role: 'status' });
      const copyCode = el('button', { class: 'btn btn--small', type: 'button' }, 'Copy');
      copyCode.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(shown);
          copyNote2.textContent = 'Cloud code copied.';
        } catch {
          copyNote2.textContent = 'Copy it from the box by hand.';
        }
      });
      parts.push(el('div', { class: 'saves__cloudcode' }, el('span', {}, 'Your cloud code'), el('b', { class: 'saves__code', 'aria-label': `Cloud code ${shown}` }, shown), copyCode), copyNote2);
    }
    const other = cloud.there;
    if (c.on && other && c.code) {
      // Another device sent a different game under the same code: the player says which one stays.
      const code = c.code;
      const mine = cloudCopy();
      const get = el('button', { class: 'btn', type: 'button' }, 'Get that one');
      get.addEventListener('click', () => {
        (cloudFind as HTMLInputElement).value = showCloudCode(code);
        cloudRestore!.click();
      });
      const keep = el('button', { class: 'btn', type: 'button' }, 'Keep this one');
      keep.addEventListener('click', async () => {
        if (await ask({ title: 'Put this device’s careers in the cloud?', text: 'They replace the copy there.', yes: 'Replace the copy' })) cloud.keepMine();
      });
      parts.push(
        el('p', { class: 'saves__text' }, `In the cloud: ${copyWords(other.backup)}. On this device: ${mine ? copyWords(mine) : 'nothing yet'}.`),
        el('div', { class: 'saves__row' }, get, keep),
      );
    } else if (c.on) {
      const now = el('button', { class: 'btn', type: 'button' }, 'Back up now');
      now.addEventListener('click', () => {
        now.disabled = true;
        cloud.now();
      });
      parts.push(now);
    }
    cloudBox.replaceChildren(...parts);
  };
  drawCloud();
  cloud.onChange = () => {
    if (cloudBox.isConnected) drawCloud();
    else cloud.onChange = null;
  };

  const saves = el(
    'div',
    { class: 'note-list saves' },
    el('h2', { class: 'saves__h' }, 'On this phone'),
    el('p', { class: 'saves__text' }, 'Each chair keeps its own career, saved here as you play.'),
    ...(ON_ITCH
      ? [el('p', { class: 'saves__text' }, 'This is the itch.io copy, so its careers are kept apart from the ones at ontherecord.longlight.games. To move one across, copy its backup code on one and paste it on the other.')]
      : []),
    phone,
    el('h2', { class: 'saves__h' }, 'Backup code'),
    el('p', { class: 'saves__text' }, `This code holds your ${chairName} career. Paste it into the game on another device, or keep the file somewhere safe.`),
    codeBox,
    el('div', { class: 'saves__row' }, copy, download),
    copyNote,
    el('p', { class: 'saves__text saves__text--gap' }, 'To bring a career back, paste its code or pick its backup file.'),
    paste,
    file,
    load,
    importNote,
    cloudHead,
    cloudBox,
    el('p', { class: 'saves__text saves__text--gap' }, cloud.restoreOnly ? 'To bring your careers here from ontherecord.longlight.games, type their cloud code. It is used once and not kept.' : 'On a new phone, type the cloud code from your other one.'),
    cloudFind!,
    cloudRestore!,
    cloudNote!,
    el('h2', { class: 'saves__h' }, 'Start over'),
    el('p', { class: 'saves__text' }, `Starts your ${chairName} career over with an empty record. Your other chair’s career is kept.`),
    restart,
  );

  const body = el('div', { class: 'board__content' });
  const tabs = el('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Your career' });
  const TABS: { id: Tab; label: string; content: HTMLElement }[] = [
    { id: 'record', label: 'Record', content: record },
    { id: 'people', label: 'People', content: remember },
    { id: 'look', label: 'Look', content: looks.el },
    { id: 'saves', label: 'Saves', content: saves },
  ];
  const show = () => {
    tabs.replaceChildren(
      ...TABS.map((t) => {
        const on = t.id === shown;
        const b = el('button', { class: `tabs__tab${on ? ' tabs__tab--on' : ''}`, type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false' }, t.label);
        b.addEventListener('click', () => {
          shown = t.id;
          keepFocus(tabs, show);
        });
        return b;
      }),
    );
    body.replaceChildren(TABS.find((t) => t.id === shown)!.content);
    body.scrollTop = 0;
    if (shown === 'look') looks.shown();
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
        menu,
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
  );  arrive(root.firstElementChild, 'career');

}
