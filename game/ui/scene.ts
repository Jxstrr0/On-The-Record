// The set: one full-screen 3D room behind the game's menus. Screens no
// longer scroll as long pages; they sit as glass panels over the room the
// moment happens in (the docket over the case file on your desk, the
// investigation over the case board, and so on).
//
// The set lives outside #app, so a screen can replace its own content
// without reloading the room: going from the docket to a case's intake
// only glides the camera. Screens call setScene() with the room and the
// camera they want, and setScene(null) when they leave for a screen that
// has its own backdrop (the home screen, the trial's courtroom).
//
// With "3D scenes" off in Settings, on Save-Data connections, or when
// WebGL or the room's files aren't there, the set is a plain dark
// backdrop and every panel works the same. Loaded rooms come from
// game/render/office.ts, so the text game never downloads three.js.

import type { CareerPath } from '../rules/career.ts';
import { settings } from '../settings.ts';
import { officeRoom, officeSound } from './office-screen.ts';

type OfficeView = import('../render/office.ts').OfficeView;
type Frame = import('../render/office.ts').Frame;
type Volume = import('../render/office.ts').Volume;
type BoardShow = import('../render/case-board.ts').BoardShow;

/** Part of the screen, in pixels. */
export interface Gap {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface SceneRequest {
  /** The lawyer's office for the path and stage, or a judge's chambers (Bench mode) for the court `stage` (1 to 3). */
  room: 'office' | 'chambers';
  /** A camera in the room's manifest ("casefile", "board", "desk", "wide", ...). */
  shot: string;
  path: CareerPath;
  stage: number;
  /**
   * Where the shot's subject should sit, as a fraction of the screen's
   * height from the top, on tall screens (phones) where the panels cover
   * the bottom. 0.5 leaves the camera as designed.
   */
  tallFocus?: number;
  /**
   * Where the subject should sit, as a fraction of the screen's width from
   * the left, on wide screens (PCs) where a panel covers the right side.
   * 0.5 leaves the camera as designed.
   */
  wideFocus?: number;
  /** The record wall's frames and the shelf's mementos (only screens that show them need to pass them). */
  record?: Frame[];
  mementos?: string[];
  /** The firm's name for the reception wall (stage 4). Remembered, so a
   *  screen that doesn't know it still shows the last one passed. */
  firm?: string | null;
  /** The staff at their desks (stage 4), by id; remembered like the name. */
  staff?: string[];
  /** Chambers: a bound volume on the shelves for each judgment. */
  judgments?: Volume[];
  /**
   * What's pinned to the case board, when the case has one. On the `board`
   * shot the camera then fits the whole board (or the paper `focus`) into
   * `gap`, the part of the screen the menus leave open; if there's hardly any
   * gap, the shot stays as designed. A request without it clears the board.
   * `onShown` is called if the room finishes loading after the request.
   */
  board?: BoardShow & { focus?: string | null; gap: () => Gap | null; onShown?: () => void };
  /** False: leave the sound alone (a promotion or the ending plays its own music). */
  sound?: false;
}

/** The room file a request wants: chambers1 to chambers3 (art/office/chambers.py), or the office. */
export function roomFor(req: SceneRequest): string {
  if (req.room === 'chambers') return `chambers${Math.min(3, Math.max(1, req.stage))}`;
  return officeRoom(req.path, req.stage);
}


let host: HTMLElement | null = null;
let view: OfficeView | null = null;
let viewRoom = '';
let loading: Promise<void> | null = null;
let wanted: SceneRequest | null = null;
let firm = '';
let staff: string[] = [];

/** The 3D set is skipped when 3D scenes are off or the connection asks to save data. */
function wantsLive(): boolean {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return settings.view3d && !conn?.saveData;
}

function ensureHost(): HTMLElement {
  if (host?.isConnected) return host;
  host = document.createElement('div');
  host.className = 'set';
  host.setAttribute('aria-hidden', 'true');
  const scrim = document.createElement('div');
  scrim.className = 'set__scrim';
  host.append(scrim);
  document.body.prepend(host);
  return host;
}

/** Tall screens get the subject lifted above the panels, wide ones moved left of them. */
function lift(req: SceneRequest): [number, number] {
  const tall = window.innerHeight > window.innerWidth * 1.1;
  // The same test as the CSS that puts panels on the right (style.css).
  const wide = window.innerWidth >= 900 && window.innerWidth >= window.innerHeight * 1.1;
  return [tall ? 1 - 2 * (req.tallFocus ?? 0.5) : 0, wide ? 1 - 2 * (req.wideFocus ?? 0.5) : 0];
}

/** What's hung on the record wall and set on the shelf, so it's only redone when it changes. */
let dressed = '';

function dress(req: SceneRequest): void {
  if (req.firm !== undefined) firm = req.firm ?? '';
  if (req.staff) staff = req.staff;
  view?.setSign(firm);
  void view?.setStaff(staff);
  if (!view || (!req.record && !req.mementos && !req.judgments)) return;
  const key = JSON.stringify([req.record ?? null, req.mementos ?? null, req.judgments ?? null]);
  if (key === dressed) return;
  dressed = key;
  if (req.record) view.setRecord(req.record);
  if (req.mementos) void view.setMementos(req.mementos);
  if (req.judgments) view.setJudgments(req.judgments);
}

/** The gap the menus leave, when a pinned board is what the shot looks at and the gap is big enough to show it. */
function boardGap(req: SceneRequest): Gap | null {
  const r = view?.hasBoard && req.shot === 'board' ? req.board?.gap() : null;
  return r && r.bottom - r.top >= 80 ? r : null;
}

function aim(req: SceneRequest, cut = false): void {
  if (!view) return;
  dress(req);
  view.setCaseBoard(req.board ?? null);
  const gap = boardGap(req);
  if (gap) {
    // the gap's middle, as setLift's shares of the screen
    view.setLift(1 - (gap.top + gap.bottom) / window.innerHeight, 1 - (gap.left + gap.right) / window.innerWidth);
    view.goBoard(req.board?.focus ?? null, gap.right - gap.left, gap.bottom - gap.top, cut);
  } else {
    view.setLift(...lift(req));
    view.go(req.shot, cut);
  }
}

/** Is the open case's board up in the 3D room? (Not with 3D off, or while the room loads.) */
export function boardShown(): boolean {
  return !!view?.hasBoard;
}

/** The paper on the case board at a point on the screen, if any. */
export function boardAt(clientX: number, clientY: number): string | null {
  return view?.boardAt(clientX, clientY) ?? null;
}

/**
 * Show a room behind the current screen, or none (null). Safe to call on
 * every render: the same room only moves its camera.
 */
export function setScene(req: SceneRequest | null): void {
  wanted = req;
  document.documentElement.classList.toggle('has-set', !!req);
  if (!req) {
    view?.dispose();
    view = null;
    viewRoom = '';
    dressed = '';
    host?.remove();
    host = null;
    return;
  }
  // Sound plays with or without the 3D room.
  if (req.sound !== false) officeSound(req.path, req.stage);
  const el = ensureHost();
  if (!wantsLive()) {
    el.classList.add('set--plain');
    return;
  }
  const room = roomFor(req);
  if (view && viewRoom === room) {
    aim(req);
    return;
  }
  if (loading) return; // the load in flight picks up the newest request
  view?.dispose();
  view = null;
  dressed = '';
  el.classList.add('set--loading');
  loading = (async () => {
    try {
      const { OfficeView } = await import('../render/office.ts');
      const v = await OfficeView.open(import.meta.env.BASE_URL, room, { idle: true, interactive: false });
      // The player may have left (or asked for another room) while it loaded.
      if (!wanted || !host || roomFor(wanted) !== room) {
        v.dispose();
        return;
      }
      view = v;
      viewRoom = room;
      dressed = '';
      host.prepend(v.el);
      aim(wanted, true);
      if (v.hasBoard) wanted.board?.onShown?.();
      requestAnimationFrame(() => host?.classList.add('set--ready'));
    } catch {
      host?.classList.add('set--plain');
    } finally {
      host?.classList.remove('set--loading');
      loading = null;
      // A request for a different room arrived mid-load: load that one now.
      if (wanted && roomFor(wanted) !== viewRoom && wantsLive()) setScene(wanted);
    }
  })();
}

// A phone turned on its side changes which screens count as tall.
// (Guarded so the tests can import screens without a browser.)
if (typeof window !== 'undefined') {
  window.addEventListener('resize', () => {
    if (!wanted || !view) return;
    // A board fitted to the menus' gap is framed again; any other shot only lifts.
    if (boardGap(wanted)) aim(wanted, true);
    else view.setLift(...lift(wanted));
  });
}
