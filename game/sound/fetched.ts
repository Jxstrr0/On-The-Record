// Sound files fetched ahead of time and kept in memory, so they start the
// moment they're asked for instead of after a download (the next voice line
// in court, the trial's next music bed, a promotion's sting).
//
// Each file is fetched whole and handed to an <audio> element as a blob:
// address, which plays at once on every browser (iPhones ignore an audio
// element's own "preload"). Only a handful are kept: the oldest is let go
// when a new one comes in. Fetching needs the asset host to share its files
// with the game's address (CORS); where it doesn't (a preview copy), fetching
// turns itself off after two refusals and everything streams as before.

export class Fetched {
  private readonly urls = new Map<string, Promise<string | null>>();
  private readonly ready = new Map<string, string>();
  /** Fetches refused outright (CORS, offline); two and fetching stops. */
  private refused = 0;

  private readonly keep: number;

  /** `keep`: how many files to hold at once. */
  constructor(keep: number) {
    this.keep = keep;
  }

  /** Start fetching a file (a no-op if it's here, on its way, or fetching is off). */
  fetch(url: string): void {
    if (this.refused >= 2 || this.urls.has(url) || typeof fetch === 'undefined' || typeof URL.createObjectURL !== 'function') return;
    const p = fetch(url, { mode: 'cors' })
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => {
        // Missing, or let go of already (too many asked for since): don't keep it.
        if (!b || this.urls.get(url) !== p) {
          if (this.urls.get(url) === p) this.urls.delete(url);
          return null;
        }
        const local = URL.createObjectURL(b);
        this.ready.set(url, local);
        return local;
      })
      .catch(() => {
        // Not shared with this address (or offline): after two, stream everything instead.
        this.refused++;
        if (this.urls.get(url) === p) this.urls.delete(url);
        return null;
      });
    this.urls.set(url, p);
    // Too many: let the oldest go. Its blob: address is freed a minute later,
    // so an element still playing it isn't cut off.
    while (this.urls.size > this.keep) {
      const oldest = this.urls.keys().next().value as string;
      this.urls.delete(oldest);
      const local = this.ready.get(oldest);
      this.ready.delete(oldest);
      if (local) window.setTimeout(() => URL.revokeObjectURL(local), 60_000);
    }
  }

  /** The address to play a file from: the copy in memory once it's here, otherwise the file itself. */
  src(url: string): string {
    const local = this.ready.get(url);
    if (!local) return url;
    // Used again: it's the newest now, last in line to be let go.
    const p = this.urls.get(url);
    if (p) {
      this.urls.delete(url);
      this.urls.set(url, p);
    }
    return local;
  }
}
