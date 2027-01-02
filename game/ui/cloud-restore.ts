// "Restore from cloud": type the cloud code from another phone and the
// careers kept under it come back. Shown in Your career › Saves and in the
// home screen's Load a career panel (a new phone has no career yet). The copy
// is someone else's data until the game's own checks pass: each chair's code
// goes through decodeSave (readCloudCopy, game/rules/career.ts).

import { readCloudCopy, type Career } from '../rules/career.ts';
import { ask } from './dialog.ts';
import { el } from './dom.ts';
import { activePath, cloud, loadedWords, loadSlot, saveCareer, started } from './save.ts';

const chair = (c: Career): string => (c.path === 'crown' ? 'Crown' : 'Defence');
const count = (c: Career): string => `${chair(c)} (${c.record.length} finished case${c.record.length === 1 ? '' : 's'})`;

/** What a cloud copy holds, in words: "Defence (5 finished cases) and Crown (2 finished cases)". */
export function copyWords(backup: string): string {
  const read = readCloudCopy(backup);
  return read.ok ? read.careers.map(count).join(' and ') : 'a copy this game can’t read';
}

/** The code box, the button and its note. `done` gets the words to show once the careers are in. */
export function cloudRestoreBlock(done: (words: string) => void, note = ''): HTMLElement[] {
  const input = el('input', {
    class: 'code code--line',
    type: 'text',
    autocomplete: 'off',
    autocapitalize: 'characters',
    spellcheck: 'false',
    placeholder: 'XXXX-XXXX-XXXX-XXXX',
    'aria-label': 'Cloud code from your other device',
  }) as HTMLInputElement;
  const status = el('p', { class: 'saves__note panel__status', role: 'status' }, note);
  const button = el('button', { class: 'btn', type: 'button' }, 'Restore from cloud');
  button.addEventListener('click', async () => {
    button.disabled = true;
    status.textContent = 'Fetching…';
    const found = await cloud.find(input.value);
    button.disabled = false;
    if (!found.ok) {
      status.textContent = found.reason;
      return;
    }
    const read = readCloudCopy(found.backup);
    if (!read.ok) {
      status.textContent = read.reason;
      return;
    }
    const replaced = read.careers.filter((c) => started(loadSlot(c.path)));
    if (replaced.length && !(await ask({ title: `Replace your ${replaced.map(chair).join(' and ')} career?`, text: `The cloud copy takes its place on this device: ${read.careers.map(count).join(' and ')}. This can’t be undone.`, yes: 'Replace it', no: 'Keep mine' }))) {
      status.textContent = '';
      return;
    }
    // The chair in play stays in play when the copy has it: it is saved last,
    // because saving a career puts its chair in play.
    const now = activePath();
    for (const c of [...read.careers.filter((x) => x.path !== now), ...read.careers.filter((x) => x.path === now)]) saveCareer(c);
    cloud.adopt(input.value, found.savedAt, found.backup);
    // The itch copy keeps no cloud code (adopt does nothing there), so it makes no promise to back up.
    done(cloud.restoreOnly ? read.careers.map(loadedWords).join(' ') : `${read.careers.map(loadedWords).join(' ')} This phone now backs up to the same cloud code.`);
  });
  return [input, button, status];
}
