// The "Look" tab on the career screen: how the player looks in the 3D
// courtroom. A live 3D view of the chosen look (a still picture when 3D
// scenes are off), what it can change (hair colour, skin tone, the beard),
// a switch to see it in robes, and every look to pick from.
// The choice is kept on this device (game/looks.ts).

import { findLook, HAIR_COLOURS, lookFor, myLook, PLAYER_LOOKS, saveMyLook, SKIN_TONES, type MyLook, type Swatch } from '../looks.ts';
import { settings } from '../settings.ts';
import { el } from './dom.ts';

export interface LookPanel {
  el: HTMLElement;
  /** Call when the tab comes into view: starts the 3D view. */
  shown(): void;
}

type Preview = import('../render/look-preview.ts').LookPreview;

export function lookPanel(): LookPanel {
  const base = import.meta.env.BASE_URL;
  let mine: MyLook = myLook();
  let robe = false;
  let preview: Preview | null = null;
  let starting = false;

  const picture = el('img', { class: 'look-still', alt: '', width: '180', height: '196' }) as HTMLImageElement;
  const stage = el('div', { class: 'look-stage' }, picture);
  const name = el('p', { class: 'look-name' });
  const tweaks = el('div', { class: 'look-tweaks' });
  const robeBtn = el('button', { class: 'chip', type: 'button', 'aria-pressed': 'false' }, 'In robes');
  robeBtn.addEventListener('click', () => {
    robe = !robe;
    robeBtn.setAttribute('aria-pressed', String(robe));
    preview?.setRobe(robe);
  });
  const status = el('p', { class: 'sr-only', role: 'status' });

  /** Show the current choice everywhere: the 3D view, the controls, storage. */
  const apply = (rebuild: boolean) => {
    saveMyLook(mine);
    const look = findLook(mine.id) ?? PLAYER_LOOKS[0]!;
    name.textContent = look.label;
    picture.src = `${base}looks/${look.id}.webp`;
    for (const b of grid.querySelectorAll<HTMLButtonElement>('.look')) b.setAttribute('aria-pressed', String(b.dataset.id === mine.id));
    if (rebuild) renderTweaks();
    void preview?.show(mine.id, lookFor(mine));
  };

  /** One row of colour swatches; the first, "As made", clears the choice. */
  const swatches = (label: string, list: readonly Swatch[], current: string | undefined, pick: (hex: string | undefined) => void) => {
    const row = el('div', { class: 'swatches', role: 'radiogroup', 'aria-label': label });
    const items: { hex: string | undefined; name: string }[] = [{ hex: undefined, name: 'As made' }, ...list];
    for (const s of items) {
      const on = s.hex === current;
      const b = el(
        'button',
        { class: `swatch${s.hex ? '' : ' swatch--none'}`, type: 'button', role: 'radio', 'aria-checked': String(on), 'aria-label': `${label}: ${s.name}`, title: s.name },
        s.hex ? '' : 'As made',
      );
      if (s.hex) b.style.setProperty('--swatch', s.hex);
      b.addEventListener('click', () => {
        for (const o of row.children) o.setAttribute('aria-checked', String(o === b));
        pick(s.hex);
        status.textContent = `${label}: ${s.name}`;
      });
      row.append(b);
    }
    return el('div', { class: 'look-tweak' }, el('span', { class: 'look-tweak__label' }, label), row);
  };

  const renderTweaks = () => {
    const look = findLook(mine.id) ?? PLAYER_LOOKS[0]!;
    const parts: HTMLElement[] = [];
    if (look.tweaks) {
      parts.push(
        swatches('Hair', HAIR_COLOURS, mine.hair, (hex) => {
          mine = { ...mine, hair: hex };
          apply(false);
        }),
        swatches('Skin', SKIN_TONES, mine.skin, (hex) => {
          mine = { ...mine, skin: hex };
          apply(false);
        }),
      );
    }
    if (look.beard) {
      const on = mine.beard ?? look.beard.on;
      const beard = el('button', { class: 'chip', type: 'button', 'aria-pressed': String(on) }, 'Beard');
      beard.addEventListener('click', () => {
        const now = !(mine.beard ?? look.beard!.on);
        mine = { ...mine, beard: now };
        beard.setAttribute('aria-pressed', String(now));
        apply(false);
      });
      parts.push(el('div', { class: 'look-tweak' }, el('span', { class: 'look-tweak__label' }, 'Facial hair'), beard));
    }
    if (!look.tweaks) parts.push(el('p', { class: 'look-tweak__note' }, 'This look comes as it is. The others can change hair colour and skin tone.'));
    tweaks.replaceChildren(...parts);
  };

  const grid = el(
    'div',
    { class: 'looks', role: 'group', 'aria-label': 'Looks' },
    ...PLAYER_LOOKS.map((l) => {
      const b = el(
        'button',
        { class: 'look', type: 'button', 'data-id': l.id, 'aria-pressed': String(mine.id === l.id) },
        el('img', { src: `${base}looks/${l.id}.webp`, alt: '', width: '90', height: '98', loading: 'lazy' }),
        el('span', {}, l.label),
      );
      b.addEventListener('click', () => {
        if (mine.id === l.id) return;
        // a new body starts as it was made
        mine = { id: l.id };
        apply(true);
        status.textContent = `Look: ${l.label}`;
      });
      return b;
    }),
  );

  const panel = el(
    'div',
    { class: 'note-list look-panel' },
    el('p', { class: 'board__intro' }, 'How you look in the courtroom and on the bench. Kept on this device.'),
    el('div', { class: 'look-top' }, stage, el('div', { class: 'look-side' }, name, tweaks, robeBtn)),
    grid,
    status,
  );
  apply(true);

  return {
    el: panel,
    shown() {
      if (preview || starting || !settings.view3d) return;
      starting = true;
      void import('../render/look-preview.ts').then(({ LookPreview }) => {
        starting = false;
        if (!panel.isConnected) return;
        preview = new LookPreview(base);
        preview.setRobe(robe);
        // it ends itself once the tab or the screen goes; next time, a new one
        preview.onGone = () => {
          preview = null;
        };
        // over the still picture, which shows until each look has loaded
        stage.append(preview.el);
        void preview.show(mine.id, lookFor(mine));
      });
    },
  };
}
