import { describe, expect, it } from 'vitest';
import { benchSeats, courtRoom, courtSeats, jurySeats, robedCourt } from '../game/ui/court-stage.ts';
import { PLAYER_LOOKS } from '../game/looks.ts';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import type { CaseFile } from '../game/rules/types.ts';
import type { Casting } from '../game/casting.ts';
import d1 from '../cases/d1-01-porch-light/case.json';
import c1 from '../cases/c1-01-bike-rack/case.json';
import d304 from '../cases/d3-04a-back-lane/case.json';
import d301b from '../cases/d3-01b-the-will/case.json';
import d306b from '../cases/d3-06b-the-review/case.json';
import s406a from '../cases/s4-06a-the-charge/case.json';

const everyone = (c: CaseFile) => new Set([...c.cast.map((m) => m.id), 'player_a', 'player_b', 'clerk', 'sheriff']);

describe('courtSeats', () => {
  it('dresses a witness on a pool body in their colours and their own face', () => {
    const c = d1 as unknown as CaseFile;
    const people = new Set([...everyone(c)].filter((id) => id !== 'becker'));
    people.add('mh_f_old_01');
    const casting: Casting = { becker: { sex: 'f', body: 'mh_f_old_01', top: '#334455', hair: '#cccccc' } };
    const seat = courtSeats(c, people, 'player_a', casting).find((s) => s.castId === 'becker');
    expect(seat).toEqual({ castId: 'becker', person: 'mh_f_old_01', mark: 'witness', look: { top: '#334455', bottom: undefined, hair: '#cccccc', face: 'becker' } });
  });

  it('seats case 1 with the player at the defence table and the Crown opposite', () => {
    const c = d1 as unknown as CaseFile;
    const seats = courtSeats(c, everyone(c), 'player_a');
    const at = (id: string) => seats.find((s) => s.castId === id);
    expect(at(c.judge.id)?.mark).toBe('judge');
    expect(at('player')).toEqual({ castId: 'player', person: 'player_a', mark: 'defence' });
    expect(at(c.counsel.opponent)?.mark).toBe('crown');
    expect(at('dupuis')?.mark).toBe('accused');
    for (const w of c.witnesses) expect(at(w.id)?.mark).toBe(w.id === 'dupuis' ? 'accused' : 'witness');
  });

  it("puts the player's own look in the judge's seat on the bench (Bench mode)", () => {
    const c = d1 as unknown as CaseFile;
    // the player's look is player_a: they sit as judge, and the chair's counsel wears the other look
    const seats = courtSeats(c, everyone(c), 'player_b', {}, [], [], 'player_a');
    expect(seats.find((s) => s.castId === c.judge.id)).toEqual({ castId: c.judge.id, person: 'player_a', mark: 'judge' });
    expect(seats.find((s) => s.castId === 'player')?.person).toBe('player_b');
    // a Court of Appeal panel: only the presiding seat is the player's
    const p = s406a as unknown as CaseFile;
    const bench = courtSeats(p, everyone(p), 'player_b', {}, [], [], 'player_a').filter((s) => /^judge\d*$/.test(s.mark));
    expect(bench.filter((s) => s.person === 'player_a').map((s) => s.mark)).toEqual(['judge']);
  });

  it("has the bench view in every courtroom: out from the judge's chair, and to the jury where there is one", () => {
    for (const room of ['provincial', 'kingsbench', 'appeal']) {
      const m = JSON.parse(readFileSync(`public/proof/court/${room}.json`, 'utf8')) as { cameras: { name: string; position: number[] }[]; marks: Record<string, { feet: number[] }> };
      const cams = new Map(m.cameras.map((c) => [c.name, c]));
      const judge = m.marks.judge!.feet;
      for (const name of ['chair', 'chair_witness', ...(m.marks.juror1 ? ['chair_jury'] : [])]) {
        const cam = cams.get(name);
        expect(cam, `${room} ${name}`).toBeDefined();
        // in the judge's eyes: within half a metre of the seat, at a seated head's height above it
        const [x, y, z] = cam!.position as [number, number, number];
        expect(Math.hypot(x - judge[0]!, z - judge[2]!), `${room} ${name}`).toBeLessThan(0.5);
        expect(y - judge[1]!, `${room} ${name}`).toBeGreaterThan(1.1);
        expect(y - judge[1]!, `${room} ${name}`).toBeLessThan(1.6);
      }
    }
  });

  it('puts a Crown-path player at the Crown table', () => {
    const c = c1 as unknown as CaseFile;
    const seats = courtSeats(c, everyone(c), 'player_b');
    expect(seats.find((s) => s.castId === 'player')).toEqual({ castId: 'player', person: 'player_b', mark: 'crown' });
    expect(seats.find((s) => s.castId === c.counsel.opponent)?.mark).toBe('defence');
  });

  it('puts a defence client in the dock, even when the case calls them "your client"', () => {
    const c = d304 as unknown as CaseFile;
    const seats = courtSeats(c, everyone(c), 'player_a');
    expect(seats.find((s) => s.castId === 'achebe')?.mark).toBe('accused');
    expect(seats.filter((s) => s.mark === 'accused')).toHaveLength(1);
  });

  it("seats a civil client beside their own counsel, not in the dock", () => {
    const claim = d301b as unknown as CaseFile;
    expect(courtSeats(claim, everyone(claim), 'player_a').find((s) => s.castId === 'annelise')?.mark).toBe('crown2');
    const defence = d306b as unknown as CaseFile;
    const seats = courtSeats(defence, everyone(defence), 'player_a');
    expect(seats.find((s) => s.castId === 'bellweather')?.mark).toBe('defence2');
    expect(seats.some((s) => s.mark === 'accused')).toBe(false);
  });

  it('seats witnesses and the accused in their pool bodies, dressed as themselves', async () => {
    const c = d304 as unknown as CaseFile;
    const cast = (await import('../art/people/cast.json')).default as { people: { id: string }[] };
    const casting = (await import('../public/proof/people/casting.json')).default as unknown as Casting;
    const people = new Set(cast.people.map((p) => p.id));
    const seats = courtSeats(c, people, 'player_a', casting);
    const achebe = seats.find((s) => s.castId === 'achebe');
    expect(achebe?.mark).toBe('accused');
    expect(achebe?.person).toBe(casting.achebe!.body);
    expect(achebe?.look?.top).toBe(casting.achebe!.top);
    // everyone in the case who takes the stand is in the room
    for (const w of c.witnesses) expect(seats.some((s) => s.castId === w.id), w.id).toBe(true);
    // the recurring cast keep their own people
    expect(seats.find((s) => s.castId === c.judge.id)?.look).toBeUndefined();
  });

  it('leaves out anyone without a 3D model', () => {
    const c = d1 as unknown as CaseFile;
    const seats = courtSeats(c, new Set([c.judge.id]), 'player_a');
    expect(seats.map((s) => s.castId)).toEqual([c.judge.id]);
  });

  it("hears a King's Bench jury trial in King's Bench, with all twelve in the box by bloc", () => {
    const c = d304 as unknown as CaseFile;
    expect(courtRoom(c)).toBe('kingsbench');
    expect(courtRoom(d1 as unknown as CaseFile)).toBe('provincial');
    const blocs = jurySeats(c);
    expect([...blocs.values()].flat()).toHaveLength(12);
    expect(blocs.get(c.jury!.blocs[0]!.id)).toEqual(['_juror1', '_juror2', '_juror3']);
    const jury = Array.from({ length: 12 }, (_, i) => ({ body: `j_${i + 1}`, top: '#2f3e5c', bottom: '#2b3442', hair: '#4a3424' }));
    const people = new Set([...everyone(c), ...jury.map((j) => j.body)]);
    const jurors = courtSeats(c, people, 'player_a', {}, jury).filter((s) => s.mark.startsWith('juror'));
    expect(jurors).toHaveLength(12);
    expect(jurors[11]).toEqual({ castId: '_juror12', person: 'j_12', mark: 'juror12', look: { top: '#2f3e5c', bottom: '#2b3442', hair: '#4a3424' } });
    // no jury seated for the case: an empty box
    expect(courtSeats(c, people, 'player_a').filter((s) => s.mark.startsWith('juror'))).toEqual([]);
  });

  it('seats every jury case with jurors the cast has built', async () => {
    const cast = (await import('../art/people/cast.json')).default as { people: { id: string; juror?: string }[] };
    const jurors = new Set(cast.people.filter((p) => p.juror).map((p) => p.id));
    const juries = JSON.parse(readFileSync('public/proof/people/juries.json', 'utf8')) as Record<string, { body: string }[]>;
    const c = d304 as unknown as CaseFile;
    expect(juries[c.id]).toHaveLength(12);
    for (const [id, seats] of Object.entries(juries)) for (const s of seats) expect(jurors.has(s.body), `${id}: ${s.body}`).toBe(true);
    for (const id of jurors) {
      expect(existsSync(`public/proof/people/${id}.glb`), `${id}.glb`).toBe(true);
      expect(existsSync(`public/proof/people/${id}.json`), `${id}.json`).toBe(true);
    }
  });

  it('seats the public on their gallery places, in their own colours', () => {
    const c = c1 as unknown as CaseFile;
    const gallery = [
      { body: 'j_a', seat: 7, top: '#2f3e5c', bottom: '#2b3442', hair: '#4a3424' },
      { body: 'j_b', seat: 2 },
    ];
    const seats = courtSeats(c, new Set([...everyone(c), 'j_a']), 'player_a', {}, [], gallery).filter((s) => s.mark.startsWith('gallery'));
    // only bodies the cast has built
    expect(seats).toEqual([{ castId: '_gallery1', person: 'j_a', mark: 'gallery7', look: { top: '#2f3e5c', bottom: '#2b3442', hair: '#4a3424' } }]);
  });

  it("puts every case's spectators on gallery places the room has", () => {
    const gallery = JSON.parse(readFileSync('public/proof/people/gallery.json', 'utf8')) as Record<string, { seat: number }[]>;
    const rooms = new Map(
      ['provincial', 'kingsbench', 'appeal'].map((r) => [r, JSON.parse(readFileSync(`public/proof/court/${r}.json`, 'utf8')).marks as Record<string, unknown>]),
    );
    for (const [id, seats] of Object.entries(gallery)) {
      // a shared file names its court at the top too
      const c = JSON.parse(readFileSync(`cases/${id}/case.json`, 'utf8')) as CaseFile;
      const marks = rooms.get(courtRoom(c))!;
      for (const s of seats) expect(marks[`gallery${s.seat}`], `${id}: gallery${s.seat}`).toBeDefined();
    }
  });

  it('hears an appeal in the Court of Appeal, the presiding justice in the middle of the panel', () => {
    const c = s406a as unknown as CaseFile;
    expect(courtRoom(c)).toBe('appeal');
    expect(benchSeats(c)).toEqual([
      { castId: 'strathearn', mark: 'judge' },
      { castId: 'holmgren', mark: 'judge2' },
      { castId: 'ivanova', mark: 'judge3' },
    ]);
    const seats = courtSeats(c, new Set([...everyone(c), 'strathearn', 'holmgren', 'ivanova']), 'player_a');
    expect(seats.filter((s) => s.mark.startsWith('judge')).map((s) => s.person)).toEqual(['strathearn', 'holmgren', 'ivanova']);
    // a judge alone keeps the single bench seat
    expect(benchSeats(d304 as unknown as CaseFile)).toEqual([{ castId: (d304 as unknown as CaseFile).judge.id, mark: 'judge' }]);
  });

  it('has a mark for everyone seated and a camera for every bench seat, in every room', () => {
    const anyone = { has: () => true } as unknown as Set<string>;
    const rooms = new Map<string, { marks: Record<string, unknown>; cameras: { name: string }[] }>();
    for (const dir of readdirSync('cases')) {
      if (!existsSync(`cases/${dir}/case.json`)) continue;
      const c = JSON.parse(readFileSync(`cases/${dir}/case.json`, 'utf8')) as CaseFile;
      if (!c.counsel) continue; // not a played case (a template)
      const room = courtRoom(c);
      if (!rooms.has(room)) rooms.set(room, JSON.parse(readFileSync(`public/proof/court/${room}.json`, 'utf8')));
      const m = rooms.get(room)!;
      for (const seat of courtSeats(c, anyone, 'player_a')) expect(m.marks[seat.mark], `${dir}: ${room} has no mark ${seat.mark}`).toBeDefined();
      for (const b of benchSeats(c)) expect(m.cameras.some((k) => k.name === b.mark), `${dir}: ${room} has no camera ${b.mark}`).toBe(true);
    }
    // counsel argue an appeal from the lectern (CourtView.toLectern)
    const appeal = rooms.get('appeal')!;
    expect(appeal.marks.lectern).toBeDefined();
    for (const cam of ['lectern', 'lectern_cross', 'witness', 'panel']) expect(appeal.cameras.some((k) => k.name === cam), cam).toBe(true);
  });

  it("robes King's Bench and not the Provincial Court", () => {
    expect(robedCourt('appeal')).toBe(true);
    expect(robedCourt('kingsbench')).toBe(true);
    expect(robedCourt('provincial')).toBe(false);
  });

  it("gives every King's Bench and Court of Appeal judge, justice and counsel a 3D person with a gown", async () => {
    const cast = (await import('../art/people/cast.json')).default as { people: { id: string; robe?: boolean }[] };
    const robed = new Set(cast.people.filter((p) => p.robe).map((p) => p.id));
    const kb = readdirSync('cases').filter((d) => /^(d3|c3|s4)-/.test(d));
    expect(kb.length).toBeGreaterThan(0);
    for (const dir of kb) {
      const c = (await import(`../cases/${dir}/case.json`)).default as unknown as CaseFile;
      if (!robedCourt(courtRoom(c))) continue;
      for (const b of benchSeats(c)) expect(robed.has(b.castId), `${dir} bench ${b.castId}`).toBe(true);
      const opponent = c.counsel.opponent;
      expect(robed.has(opponent), `${dir} counsel ${opponent}`).toBe(true);
    }
    for (const l of PLAYER_LOOKS) expect(robed.has(l.id), `player look ${l.id}`).toBe(true);
  });

  it("puts the player's own hair, skin and beard on their own look, at the table or on the bench", () => {
    const c = d1 as unknown as CaseFile;
    const mine = { hair: '#c4a46e', skin: '#66412c', beard: false };
    const people = new Set([...everyone(c), 'player_c']);
    const atTable = courtSeats(c, people, 'player_c', {}, [], [], undefined, mine);
    expect(atTable.find((s) => s.castId === 'player')).toEqual({ castId: 'player', person: 'player_c', mark: 'defence', look: mine });
    // on the bench: the judge's seat wears it; the counsel in the player's chair wears an original look as it comes
    const bench = courtSeats(c, people, 'player_b', {}, [], [], 'player_c', mine);
    expect(bench.find((s) => s.mark === 'judge')).toMatchObject({ person: 'player_c', look: mine });
    expect(bench.find((s) => s.castId === 'player')?.look).toBeUndefined();
    // nothing changed: no look at all, so the body comes as built
    expect(courtSeats(c, people, 'player_c').find((s) => s.castId === 'player')?.look).toBeUndefined();
  });
});
