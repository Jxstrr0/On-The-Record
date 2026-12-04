// The firm's staff at their desks in the stage 4 suite (office.ts): what
// each one is doing from moment to moment. They work at their screens, read
// the papers beside them, glance at a colleague, look away to think, and
// look up when the player comes over. There's no typing clip, so it's all
// done with where they look (Person.lookAt, which turns the eyes and head
// smoothly) and the small reactions Person already has (lean in, look down
// at notes, nod).
//
// Runs per frame from OfficeView's loop, only while the room is live (not
// behind the menus, where the room draws only when something changes).

import * as THREE from 'three';
import type { Person, Reaction } from './person.ts';
import type { Mark } from './room.ts';

type Activity = 'screen' | 'papers' | 'colleague' | 'think' | 'player';

/** Each activity: how often it's picked, how long it lasts (seconds), and
 *  how likely it brings a small reaction with it. */
const ACTIVITIES: Record<Activity, { weight: number; seconds: [number, number]; reaction?: [Reaction, number] }> = {
  screen: { weight: 6, seconds: [5, 14], reaction: ['lean-in', 0.25] },
  papers: { weight: 3, seconds: [3, 8], reaction: ['notes', 0.5] },
  colleague: { weight: 1.2, seconds: [1.5, 3.5], reaction: ['nod', 0.3] },
  think: { weight: 0.6, seconds: [1.2, 2.5] },
  // only while the player's camera is on them (see update)
  player: { weight: 0.8, seconds: [1.5, 3] },
};

export class StaffLife {
  private doing: Activity = 'screen';
  private until = 0;
  private clock = 0;
  /** A wait before looking up at the player (they finish what they're doing). */
  private noticeAt = -1;
  private colleague: Person | null = null;
  /** Which side of the desk their papers are on, and where "away" is. */
  private side = Math.random() < 0.5 ? -1 : 1;
  private forward = new THREE.Vector3();
  private right = new THREE.Vector3();
  private feet = new THREE.Vector3();
  private aim = new THREE.Vector3();

  readonly person: Person;
  /** Everyone else at their desks, for a glance at a colleague. */
  private others: () => Person[];

  constructor(person: Person, mark: Mark, others: () => Person[]) {
    this.person = person;
    this.others = others;
    this.feet.set(...mark.feet);
    // what's in front of them: the way they sit, level
    this.forward.set(mark.face[0] - mark.feet[0], 0, mark.face[2] - mark.feet[2]).normalize();
    this.right.set(-this.forward.z, 0, this.forward.x);
    // at a desk the head does more of the looking than in court
    person.headTurn = { share: 0.75, limit: 0.7 };
    person.lookAt = this.aim;
    this.until = 1 + Math.random() * 6;
    this.point('screen');
  }

  /** The player has come over (the camera is moving to a shot that shows
   *  the staff): most of them look up, each after their own moment. */
  notice(): void {
    if (Math.random() < 0.75) this.noticeAt = this.clock + 0.4 + Math.random() * 1.4;
  }

  /** Called every frame: `eye` is the camera, `watched` whether the shot
   *  is on the staff. */
  update(dt: number, eye: THREE.Vector3, watched: boolean): void {
    this.clock += dt;
    if (this.noticeAt >= 0 && this.clock >= this.noticeAt) {
      this.noticeAt = -1;
      this.start('player');
    } else if (this.clock >= this.until) {
      this.start(this.choose(watched));
    }
    if (this.doing === 'player') this.aim.copy(eye);
    else if (this.doing === 'colleague' && this.colleague) this.colleague.headPosition(this.aim);
  }

  private choose(watched: boolean): Activity {
    // never two looks at the player or a colleague in a row
    const options = (Object.keys(ACTIVITIES) as Activity[]).filter(
      (a) => (a !== 'player' || watched) && !(a === this.doing && (a === 'player' || a === 'colleague')),
    );
    let r = Math.random() * options.reduce((s, a) => s + ACTIVITIES[a].weight, 0);
    for (const a of options) {
      r -= ACTIVITIES[a].weight;
      if (r <= 0) return a;
    }
    return 'screen';
  }

  private start(a: Activity): void {
    if (a === 'colleague') {
      const near = this.others().filter((p) => p !== this.person);
      this.colleague = near.length ? near[Math.floor(Math.random() * near.length)]! : null;
      if (!this.colleague) a = 'screen';
    }
    this.doing = a;
    const [lo, hi] = ACTIVITIES[a].seconds;
    this.until = this.clock + lo + Math.random() * (hi - lo);
    this.point(a);
    const reaction = ACTIVITIES[a].reaction;
    if (reaction && Math.random() < reaction[1]) this.person.react(reaction[0]);
  }

  /** Where each activity looks (the player and a colleague move, so update
   *  follows them). */
  private point(a: Activity): void {
    const floor = this.feet.y;
    const at = (ahead: number, aside: number, height: number) =>
      this.aim.copy(this.feet).addScaledVector(this.forward, ahead).addScaledVector(this.right, aside).setY(floor + height);
    if (a === 'screen') at(0.75, 0, 1.0);
    else if (a === 'papers') at(0.5, 0.3 * this.side, 0.76);
    else if (a === 'think') at(2.5, 1.6 * -this.side, 1.5);
  }
}
