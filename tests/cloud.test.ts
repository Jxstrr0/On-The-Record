// Cloud backup (game/ui/cloud.ts): the cloud copy carries both chairs' save
// codes and comes back only through decodeSave; the cloud code stays on this
// phone, out of every save code and every copy sent.
import { describe, expect, it } from 'vitest';
import { decodeSave, encodeSave, joinCloudCopy, newCareer, readCloudCopy, type Career } from '../game/rules/career.ts';
import { cleanCloudCode, fingerprint, newCloudCode, readCloudState, showCloudCode } from '../game/ui/cloud.ts';

const crown = (): Career => ({ ...newCareer('crown'), stage: 2, record: [{ caseId: 'c1-01', title: 'R. v. Dupuis', outcome: 'win', label: 'Guilty', via: 'trial', points: 12, memento: 'pin' }] });
const defence = (): Career => ({ ...newCareer('defence'), record: [{ caseId: 'c1-02', title: 'R. v. Two', outcome: 'loss', label: 'Not guilty', via: 'trial', points: 0, memento: '' }] });

describe('the cloud copy', () => {
  it('round trips both chairs', () => {
    const back = readCloudCopy(joinCloudCopy([defence(), crown()]));
    expect(back.ok && back.careers).toEqual([defence(), crown()]);
  });

  it('carries one chair alone', () => {
    const back = readCloudCopy(joinCloudCopy([crown()]));
    expect(back.ok && back.careers).toEqual([crown()]);
  });

  it('is plain save codes, so the Worker sees an OTR1: code in its alphabet', () => {
    const copy = joinCloudCopy([defence(), crown()]);
    expect(copy.startsWith('OTR1:')).toBe(true);
    expect(copy).toMatch(/^[A-Za-z0-9+/=_.:$-]+$/);
    expect(copy.split('$').map((p) => decodeSave(p).ok)).toEqual([true, true]);
  });

  it('refuses a changed part, a third career and the same chair twice', () => {
    const [a = '', b = ''] = joinCloudCopy([defence(), crown()]).split('$');
    expect(readCloudCopy(`${a}$${b.slice(0, -1)}x`).ok).toBe(false);
    expect(readCloudCopy(`${a}$${b}$${a}`).ok).toBe(false);
    expect(readCloudCopy(`${a}$${a}`).ok).toBe(false);
    expect(readCloudCopy('').ok).toBe(false);
    expect(readCloudCopy('PEW1:abc').ok).toBe(false);
  });

  it('runs every part through the save checks', () => {
    const odd = encodeSave({ ...crown(), cloud: { code: 'K7QF2MXP9WCDHT4R' } } as unknown as Career);
    const back = readCloudCopy(odd);
    expect(back.ok).toBe(true);
    expect(JSON.stringify(back.ok && back.careers)).not.toContain('K7QF2MXP9WCDHT4R');
  });
});

describe('the cloud code', () => {
  it('is 16 easy-to-read letters and numbers', () => {
    for (let i = 0; i < 50; i++) expect(newCloudCode()).toMatch(/^[2-9A-HJKMNP-Z]{16}$/);
    expect(showCloudCode('K7QF2MXP9WCDHT4R')).toBe('K7QF-2MXP-9WCD-HT4R');
  });

  it('is read back however it is typed, and refused when wrong', () => {
    expect(cleanCloudCode('k7qf-2mxp 9wcd-ht4r')).toBe('K7QF2MXP9WCDHT4R');
    expect(cleanCloudCode('K7QF2MXP9WCDHT4')).toBeNull();
    expect(cleanCloudCode('K7QF2MXP9WCDHT4O')).toBeNull(); // O is not in the alphabet
    expect(cleanCloudCode(undefined)).toBeNull();
  });

  it('settings from storage are tidied: anything odd reads as off', () => {
    const off = { code: null, on: false, last: 0, fp: '' };
    expect(readCloudState(null)).toEqual(off);
    expect(readCloudState('{not json')).toEqual(off);
    expect(readCloudState('{"code":"<b>","on":"yes","last":-4,"fp":"zz<"}')).toEqual(off);
    expect(readCloudState('{"code":"K7QF2MXP9WCDHT4R","on":true,"last":5,"fp":"ab12"}')).toEqual({ code: 'K7QF2MXP9WCDHT4R', on: true, last: 5, fp: 'ab12' });
  });

  it('a fingerprint spots a change', () => {
    const a = joinCloudCopy([crown()]);
    expect(fingerprint(a)).toBe(fingerprint(a));
    expect(fingerprint(a)).not.toBe(fingerprint(joinCloudCopy([defence()])));
    expect(fingerprint(a)).toMatch(/^[0-9a-f]{32}$/);
  });
});
