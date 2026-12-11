// The page policy (scripts/page-policy.mjs) written into dist/index.html by the build.
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JS build script, no types
import { pagePolicy, withPolicy } from '../scripts/page-policy.mjs';

const page = '<!doctype html><html><head><meta charset="utf-8" /><title>x</title></head><body><script>var a=1</script><script type="module" src="./a.js"></script></body></html>';

describe('page policy', () => {
  it('refuses outside scripts, frames and plugins, and allows only the asset host for voice', () => {
    const p = pagePolicy(page) as string;
    expect(p).toMatch(/default-src 'self'/);
    expect(p).toMatch(/object-src 'none'/);
    // The only frame is the Feedback form's human check.
    expect(p).toMatch(/frame-src https:\/\/challenges\.cloudflare\.com(;|$)/);
    expect(p).toMatch(/media-src 'self' blob: https:\/\/assets\.longlight\.games/);
    const script = p.split('; ').find((d) => d.startsWith('script-src'))!;
    expect(script).not.toMatch(/unsafe-inline/);
    expect(script.split(' ').filter((s) => s.startsWith('https:'))).toEqual(['https://static.cloudflareinsights.com', 'https://challenges.cloudflare.com']);
    // A note from the Feedback form goes only to the contact-form Worker; play counts only to PostHog.
    const connect = p.split('; ').find((d) => d.startsWith('connect-src'))!;
    expect(connect.split(' ').filter((s) => s.startsWith('https:'))).toEqual(['https://assets.longlight.games/ontherecord/sound/', 'https://assets.longlight.games/ontherecord/voice/', 'https://cloudflareinsights.com', 'https://contact.longlight.games', 'https://saves.longlight.games/v1/ontherecord/', 'https://account.longlight.games/api/me', 'https://us.i.posthog.com']);
  });

  it('allows an inline script only by its fingerprint', () => {
    expect(pagePolicy(page)).toMatch(/'sha256-[A-Za-z0-9+/=]+'/);
  });

  it('goes in right after the charset line, once', () => {
    const out = withPolicy(page) as string;
    expect(out.indexOf('Content-Security-Policy')).toBeGreaterThan(out.indexOf('charset'));
    expect(out.indexOf('Content-Security-Policy')).toBeLessThan(out.indexOf('<script'));
    expect(() => withPolicy(out)).toThrow();
  });
});
