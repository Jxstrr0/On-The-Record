// The in-game credits, read from CREDITS.md (docs/HANDOFF.md: "Generate the
// in-game credits from that file"). Pure: text in, sections out, so a new
// row in CREDITS.md shows up in the game with no other change.
//
// Each "## Section" table becomes a list of rows. The Voice table logs every
// recorded line; the credits fold it into one row per voice with its count.

export interface CreditRow {
  name: string;
  /** Author or maker, when the table has one. */
  by?: string;
  licence?: string;
}

export interface CreditSection {
  title: string;
  rows: CreditRow[];
}

/** Plain text from a Markdown cell: no backticks, link brackets or bold. */
function plain(cell: string): string {
  return cell
    .replace(/\s*\((?:in )?`[^)]*`\)/g, '') // file paths in brackets are for us, not players
    .replace(/ in `[a-z]+\/[^`]*`/g, '')
    .replace(/\(`[a-z]+\/[^`]*`, /g, '(')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]*)\*\*/g, '$1')
    .trim();
}

function cells(line: string): string[] {
  return line.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(plain);
}

/** A voice's short name: "Abby - Conversational, Warm" → "Abby"; a stock voice keeps its quoted name. */
function voiceName(cell: string): string {
  const quoted = /"([^"]+)"/.exec(cell)?.[1] ?? cell;
  return quoted.split(' - ')[0]!.trim();
}

export function parseCredits(md: string): CreditSection[] {
  const sections: CreditSection[] = [];
  let title = '';
  let header: string[] | null = null;
  let rows: string[][] = [];

  const finish = () => {
    if (!header || rows.length === 0) {
      header = null;
      rows = [];
      return;
    }
    const col = (name: string) => header!.findIndex((h) => h.toLowerCase() === name);
    let out: CreditRow[];
    if (header[0]!.toLowerCase() === 'line') {
      // One row per voice, with how many lines it recorded.
      const voice = col('voice');
      const counts = new Map<string, number>();
      for (const r of rows) {
        const name = voiceName(r[voice] ?? '');
        if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
      }
      out = [...counts.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([name, n]) => ({ name, by: `ElevenLabs · ${n} line${n === 1 ? '' : 's'}` }));
    } else {
      const by = col('author');
      const licence = col('licence');
      out = rows.map((r) => ({
        name: r[0]!,
        ...(by >= 0 && r[by] ? { by: r[by] } : {}),
        ...(licence >= 0 && r[licence] ? { licence: r[licence] } : {}),
      }));
    }
    const existing = sections.find((s) => s.title === title);
    if (existing) existing.rows.push(...out);
    else sections.push({ title, rows: out });
    header = null;
    rows = [];
  };

  for (const line of md.split('\n')) {
    const heading = /^##\s+(.+)$/.exec(line);
    if (heading) {
      finish();
      title = plain(heading[1]!);
      continue;
    }
    if (!line.trim().startsWith('|')) {
      // A paragraph between two tables ends the first one.
      if (line.trim()) finish();
      continue;
    }
    const c = cells(line);
    if (c.every((x) => /^:?-{3,}:?$/.test(x))) continue;
    if (!header) header = c;
    else rows.push(c);
  }
  finish();
  return sections.filter((s) => s.title && s.rows.length);
}
