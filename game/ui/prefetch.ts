// Fetching the next 3D room before the player walks into it: the courtroom
// while they're at pretrial, the office while the start screen is up. The files
// go into the browser's own cache, where the room finds them, so the wait is
// over (or shorter) by the time it's wanted. One file at a time and at low
// priority, so nothing on screen now is held up; a file that fails is left for
// the room itself to fetch.

import { lighterFiles } from '../settings.ts';
import { ON_ITCH } from './on-itch.ts';

const DIR = `${import.meta.env.BASE_URL}proof/`;
const asked = new Set<string>();

async function take(url: string): Promise<Response> {
  const r = await fetch(url, { priority: 'low' } as RequestInit);
  if (!r.ok) throw new Error(url);
  return r;
}

/** Fetch each file once a visit, in turn, for as long as `wanted` says so. */
async function fill(urls: string[], wanted: () => boolean): Promise<void> {
  for (const url of urls) {
    if (!wanted()) return;
    if (asked.has(url)) continue;
    asked.add(url);
    try {
      await (await take(url)).arrayBuffer();
    } catch {
      asked.delete(url);
      return; // no connection, most likely: leave it
    }
  }
}

/** Fast enough to fetch ahead for what may never be opened. Browsers that don't say are taken as fast. */
export function goodConnection(): boolean {
  const c = (navigator as Navigator & { connection?: { effectiveType?: string } }).connection;
  return (c?.effectiveType ?? '4g') === '4g';
}

type RoomFiles = { files: { glb: string; lightmap: string; lightmapSmall?: string; props?: string; propsSmall?: string } };
type PersonFiles = { glb: string; small?: string };

/** Fetch a room, then the people in it, while `wanted` still holds. */
export async function prefetchRoom(room: string, people: string[], wanted: () => boolean): Promise<void> {
  const small = lighterFiles();
  try {
    const { files } = (await (await take(`${DIR}court/${room}.json`)).json()) as RoomFiles;
    const names = [files.glb, (small && files.lightmapSmall) || files.lightmap, (small && files.propsSmall) || files.props];
    await fill(names.filter((n): n is string => !!n).map((n) => `${DIR}court/${n}`), wanted);
    // The itch.io copy keeps everyone's file list in one place (render/person.ts).
    if (ON_ITCH) return;
    for (const id of new Set(people)) {
      if (!wanted()) return;
      const m = (await (await take(`${DIR}people/${id}.json`)).json()) as PersonFiles;
      await fill([`${DIR}people/${(small && m.small) || m.glb}`], wanted);
    }
  } catch {
    // The room fetches what's missing when it opens.
  }
}
