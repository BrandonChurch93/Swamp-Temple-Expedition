// The near half of the route walked end to end with the hands of src/hands/ (the lead's note of Dec 3, 2026,
// 3:50 AM MT): one world of the scenes' systems and the hands' system, stepped a tick at a time from the boat.
// The walker steps off, takes the machete and the lantern, cuts the curtain, climbs down, wades, puts the tools
// where they ride, takes the disc with both hands, carries it, sets it down where the vines want the machete,
// fits it, turns it home and walks through the door. Every act that names a thing is written down with the
// system that reported it: each is reported once, by its owner (the ruling of 2:43 AM MT), and none is refused.
// The creatures' systems are left out: this is the scenes and the hands.
import { describe, expect, it } from 'vitest';
import { HANDS, handsOf, handsWith } from '../../src/hands/shapes.ts';
import { systems as handSystems } from '../../src/hands/systems.ts';
import { buildOf, thingOf } from '../../src/scenes/area.ts';
import { configPaths } from '../../src/scenes/config-paths.ts';
import { cutBuildOf, cutRow, type CutSlot } from '../../src/scenes/cut.ts';
import { discRows, rollTicks, socketShape, UNIT as GATE, type GateBuild, type GateSlot } from '../../src/scenes/gate/system.ts';
import { systems as sceneSystems } from '../../src/scenes/systems.ts';
import type { HandName, System, TickContext, TickEvent, TickInputs, Vec3, World, WorldState } from '../../src/walk/contract.ts';
import { headingOf, turned } from '../../src/walk/geometry.ts';
import { makeState, makeWorld, stillInputs } from '../../src/walk/state.ts';
import { actsFrom, startWalk, step } from '../../src/walk/step.ts';
import { allStates, outlineOf } from '../../src/walk/table.ts';
import type { ActRow, Input } from '../../src/walk/types.ts';
import { actsIn, pathOf, refusedIn, SEED, sources, tick } from './checks.ts';

const order = (unit: string) => sources.layout.areas.findIndex((x) => x.unit === unit);
const NEAR = configPaths.filter((p) => /^units\.[^.]+\.build$/.test(p)).map((p) => p.split('.')[1]).sort((a, b) => order(a) - order(b));
const BOTH: readonly HandName[] = ['main', 'other'];

/** An act that names a thing, as a system reported it. */
interface Told { by: string; tick: number; input: Input; ok: boolean }

/** Systems with every act that names a thing written down: who reported it, at which tick, and whether the table held it. */
function spied(systems: readonly System[], log: Told[]): System[] {
  return systems.map((system) => ({
    ...system,
    step: (slot: unknown, t: TickContext) => system.step(slot, {
      ...t,
      act: (input, where) => {
        const said = t.act(input, where);
        if (input.thing !== undefined) log.push({ by: system.name, tick: t.tick, input, ok: said.ok });
        return said;
      },
    }),
  }));
}

/** The units whose vines are cut, each with its row. */
const cuts = new Map<string, ActRow>();
for (const unit of NEAR) { try { cuts.set(unit, cutRow(makeWorld(sources, sceneSystems), unit).row); } catch { /* a unit without vines */ } }

interface Ask { at?: readonly number[]; closed?: boolean }
interface Options { takes?: boolean; takeWith?: Record<string, HandName> }

/** A walk of the near half: the state, stepped a tick at a time, the hands kept where the walker carries them. */
class Walk {
  readonly log: Told[] = [];
  readonly events: TickEvent[] = [];
  readonly of: World = makeWorld(sources, [...spied(sceneSystems, this.log), ...spied(handSystems, this.log)]);
  now: WorldState = makeState(this.of, SEED, NEAR[0]);
  /** Each hand in the rig's frame, and whether it is closed. */
  private carry: Record<HandName, { at: Vec3; closed: boolean }>;
  private readonly options: Options;

  constructor(options: Options = {}) {
    this.options = options;
    this.carry = { main: { at: this.rest('main'), closed: false }, other: { at: this.rest('other'), closed: false } };
  }

  get at(): string { return this.now.walker.table.at; }
  get tools() { return this.now.walker.table.tools; }
  get hands() { return handsOf(this.now); }

  /** Where a hand is carried: beside and before the body, below the eyes, in the rig's frame. */
  private rest(hand: HandName): Vec3 {
    const { bodyWidthM, eyeHeightM } = sources.config.walk;
    return [(hand === 'main' ? 1 : -1) * bodyWidthM / 2, eyeHeightM * 0.7, -bodyWidthM];
  }

  private inRig(p: readonly number[]): Vec3 {
    const rig = this.now.walker.rig;
    const [x, z] = turned(p[0] - rig.p[0], p[2] - rig.p[2], -rig.yawDeg);
    return [x, p[1] - rig.p[1], z];
  }

  /** One tick: each hand named is put at a point of the world, closed or open; the others stay as they are carried. */
  beat(ask: Partial<Record<HandName, Ask>> = {}, move: Partial<Pick<TickInputs, 'move' | 'turnDeg'>> = {}): this {
    for (const h of BOTH) {
      const a = ask[h];
      if (a?.at) this.carry[h].at = this.inRig(a.at);
      if (a?.closed !== undefined) this.carry[h].closed = a.closed;
    }
    const still = stillInputs(this.of);
    const inputs: TickInputs = {
      ...still,
      hands: { main: { p: [...this.carry.main.at], q: still.hands.main.q }, other: { p: [...this.carry.other.at], q: still.hands.other.q } },
      grip: { main: this.carry.main.closed, other: this.carry.other.closed },
      ...move,
    };
    this.now = tick(this.now, inputs, this.events, this.of);
    return this;
  }

  /** A hand back to where it is carried. */
  home(...hands: HandName[]): this {
    for (const h of hands) this.carry[h].at = this.rest(h);
    return this.beat();
  }

  /** Walks toward a point until the feet are within `nearM` of it (true), or `until` holds or something stops him (false). */
  go(target: readonly number[], nearM = 0.05, until: () => boolean = () => false): boolean {
    let stopped = 0;
    for (let i = 0; i < 8000; i++) {
      const feet = this.now.walker.feet;
      const dx = target[0] - feet[0];
      const dz = target[2] - feet[2];
      const far = Math.hypot(dx, dz);
      if (far <= nearM) return true;
      if (until()) return false;
      const stride = sources.config.walk.wadeSpeedMps * this.of.tickSeconds;
      const turnDeg = ((((headingOf(dx, dz) - this.now.walker.rig.yawDeg) % 360) + 540) % 360) - 180;
      this.beat({}, { turnDeg, move: { forward: Math.min(1, far / stride), right: 0, run: false } });
      const after = this.now.walker.feet;
      stopped = Math.hypot(after[0] - feet[0], after[2] - feet[2]) < 1e-6 ? stopped + 1 : 0;
      if (stopped > 20) return false;
    }
    return false;
  }

  /** The row that takes a thing the table still has as found, from the state the walker is in. */
  private taking(): ActRow | undefined {
    if (this.options.takes === false) return undefined;
    return actsFrom(this.of.table, this.at).find((a) => a.by === 'walker' && a.gives !== undefined && this.tools[a.gives] === 'found');
  }

  /** The unit whose vines stand before the walker, uncut, in the state their cut starts from. */
  private vines(): string | undefined {
    return [...cuts.keys()].find((unit) => cuts.get(unit)?.from === this.at && !this.vinesOf(unit).cut);
  }

  /** The vines' part of a unit's slot. */
  vinesOf(unit: string): CutSlot {
    const parts = Object.values(this.now.slots[unit] as Record<string, unknown>);
    return parts.find((v) => v !== null && typeof v === 'object' && 'cut' in v && 'swings' in v) as CutSlot;
  }

  /** Whether the hands have something to do here before the walker goes on. */
  due(): boolean {
    const { fit, turn } = discRows(this.of);
    return this.taking() !== undefined || this.vines() !== undefined || this.at === fit.from || this.at === turn.from;
  }

  /** A hand puts the thing it holds where it rides. */
  stow(id: string): this {
    for (const h of handsWith(this.hands, id)) {
      this.beat({ [h]: { at: this.hands.rides[id] } });
      this.beat({ [h]: { at: this.hands.rides[id], closed: false } });
      this.home(h);
    }
    return this;
  }

  /** The two sides of a thing for both hands, where it is. */
  private sides(id: string): Record<HandName, Vec3> {
    const p = this.hands.things[id].pose?.p as Vec3;
    const half = sources.config.walk.bodyWidthM / 4;
    return { main: [p[0] + half, p[1], p[2]], other: [p[0] - half, p[1], p[2]] };
  }

  /** The hands close on a thing where it waits, rides or lies: one hand, or both for a thing of both. */
  grasp(id: string, hand?: HandName): this {
    const tool = this.of.table.tools.find((t) => t.id === id);
    if (!tool) throw new Error(`no thing ${id}`);
    if (tool.hands > 1) {
      const at = this.sides(id);
      this.beat({ main: { at: at.main, closed: false }, other: { at: at.other, closed: false } });
      return this.beat({ main: { closed: true }, other: { closed: true } });
    }
    const h = hand ?? this.options.takeWith?.[id] ?? (sources.config.hands.items[id].hand as HandName);
    const p = this.hands.things[id].pose?.p as Vec3;
    this.beat({ [h]: { at: p, closed: false } });
    this.beat({ [h]: { closed: true } });
    return this.home(h);
  }

  /** Swings of a hand through a unit's vines: a fast move within reach and a tick of rest, until the table has them cut or the swings are over. */
  swing(unit: string, hand: HandName, swings: number): this {
    const c = thingOf(sources, unit, 'cut').centre;
    const ends: Vec3[] = [[c[0] - 0.3, c[1] - 0.2, c[2]], [c[0] + 0.3, c[1] - 0.6, c[2]]];
    const from = this.at;
    for (let i = 0; i < swings && this.at === from; i++) {
      this.beat({ [hand]: { at: ends[i % 2] } });
      this.beat({ [hand]: { at: ends[i % 2] } });
    }
    return this;
  }

  /** What the hands do where the walker stands. False where nothing was to do. */
  business(): boolean {
    const take = this.taking();
    if (take?.gives !== undefined) {
      const tool = this.of.table.tools.find((t) => t.id === take.gives);
      // A thing for both hands wants both empty: what they hold goes where it rides first.
      if (tool && tool.hands > 1) for (const t of this.of.table.tools) if (handsWith(this.hands, t.id).length > 0) this.stow(t.id);
      this.go(this.hands.things[take.gives].pose?.p as Vec3, 0.7);
      this.grasp(take.gives);
      expect(this.tools[take.gives], `${take.gives} taken`).toBe('hand');
      return true;
    }
    const unit = this.vines();
    if (unit !== undefined) {
      const row = cuts.get(unit) as ActRow;
      this.go(thingOf(sources, unit, 'cut').centre, 0.7);
      const blades = row.needs?.inHand ?? [];
      // What both hands carry is set down before the walker, and the blade is drawn from where it rides.
      const down = this.of.table.tools.filter((t) => t.hands > 1 && this.tools[t.id] === 'hand').map((t) => t.id);
      if (down.length > 0) this.beat({ main: { closed: false }, other: { closed: false } });
      for (const blade of blades) if (this.tools[blade] === 'rides') this.grasp(blade);
      const hand = blades.flatMap((b) => handsWith(this.hands, b))[0] ?? 'main';
      this.swing(unit, hand, cutBuildOf(sources, unit).swings * 3);
      this.home(hand);
      if (this.at !== row.to) return true;
      if (down.length > 0) {
        for (const blade of blades) this.stow(blade);
        for (const id of down) this.grasp(id);
      }
      return true;
    }
    const { fit, turn } = discRows(this.of);
    const socket = socketShape(sources).centre;
    const door = thingOf(sources, GATE, 'door');
    const front = socket[2] + (door.size as number[])[2];
    const r = ((door.size as number[])[0] / 2) * 0.1;
    const beside = (sign: number, deg: number): Vec3 => [socket[0] + sign * r * Math.cos((deg * Math.PI) / 180), socket[1] + sign * r * Math.sin((deg * Math.PI) / 180), front];
    if (this.at === fit.from) {
      this.go(socket, 0.7);
      // The disc is carried to the socket and let go there.
      this.beat({ main: { at: beside(-1, 0) }, other: { at: beside(1, 0) } });
      this.beat({ main: { closed: false }, other: { closed: false } });
      return true;
    }
    if (this.at === turn.from) {
      const home = buildOf<GateBuild>(sources, GATE).disc.turnHomeDeg;
      for (let deg = 0; deg <= home + 10 && this.at === turn.from; deg += 5) this.beat({ main: { at: beside(-1, deg), closed: true }, other: { at: beside(1, deg), closed: true } });
      this.beat({ main: { closed: false }, other: { closed: false } });
      this.home('main', 'other');
      for (let i = 0; i <= rollTicks(this.of); i++) this.beat();
      return true;
    }
    return false;
  }

  /** Walks the route's points, doing what the hands have to do on the way, until `until` holds. Returns where he was stopped, if he was. */
  along(points: readonly (readonly number[])[], until: () => boolean = () => false): string | null {
    for (const p of points) {
      for (let i = 0; i < 40; i++) {
        if (until()) return null;
        if (this.go(p, 0.05, () => until() || this.due())) break;
        if (until()) return null;
        if (!this.business()) return `stopped at ${this.now.walker.feet.map((v) => v.toFixed(2)).join(', ')} in ${this.at}, on the way to ${p.join(', ')}`;
      }
    }
    return null;
  }
}

const unitOf = new Map(allStates(makeWorld(sources, sceneSystems).table).map((s) => [s.id, s.unit]));
const isNear = (stateId: string) => NEAR.includes(unitOf.get(stateId) as string);

/** The outline of the route up to the first state beyond the near half: its acts, and the table as it stands there. */
function outline(of: World) {
  let walker = startWalk(of.table, SEED).walker;
  const acts: { input: Input; id: string | undefined }[] = [];
  for (const input of outlineOf(of.table)) {
    const r = step(of.table, walker, input);
    walker = r.walker;
    acts.push({ input, id: r.act });
    if (!isNear(walker.at)) break;
  }
  return { acts, walker };
}

/** The points of the near half, and of the area behind the door. */
function route(): number[][] {
  const next = sources.layout.areas[order(NEAR[NEAR.length - 1]) + 1].unit;
  return [...NEAR.flatMap((unit) => pathOf(unit)), ...pathOf(next).slice(0, 2)];
}

describe('the near half of the route, with the hands', () => {
  it('is walked from the boat through the round door: every act that names a thing is reported once, by its owner, and none is refused', () => {
    const walk = new Walk();
    const want = outline(walk.of);
    expect(isNear(walk.at)).toBe(true);
    const stopped = walk.along(route(), () => !isNear(walk.at));
    expect(stopped).toBeNull();

    // The table stands where the outline of the route stands behind the door, with every thing where the outline has it.
    expect(walk.at).toBe(want.walker.at);
    expect(walk.tools).toEqual(want.walker.tools);
    expect((walk.now.slots[GATE] as GateSlot).disc).toBe('home');

    // Every act that names a thing, in the outline's order, each once.
    const things = want.acts.filter((a) => a.input.thing !== undefined);
    expect(walk.log.map((l) => `${l.input.verb} ${l.input.thing}`)).toEqual(things.map((a) => `${a.input.verb} ${a.input.thing}`));
    expect(walk.log.filter((l) => !l.ok)).toEqual([]);
    expect(refusedIn(walk.events)).toEqual([]);

    // Its owner: a scene for the act on its own mechanism (its vines, the disc at its socket), the hands for every act of gripping.
    const { fit, turn } = discRows(walk.of);
    const owners = new Map<string, string>([...[...cuts].map(([unit, row]): [string, string] => [row.id, unit]), [fit.id, GATE], [turn.id, GATE]]);
    expect(walk.log.map((l) => l.by)).toEqual(things.map((a) => owners.get(a.id ?? '') ?? HANDS));
    expect(new Set(walk.log.map((l) => l.by)).size).toBeGreaterThan(2);

    // The rows of the table that were done, the goings among them, are the outline's, each once and in its order.
    expect(actsIn(walk.events)).toEqual(want.acts.map((a) => a.id).filter((id) => id));
  });

  it('does not cut the curtain for a walker who took no tool: his swings cut nothing and the vines stop him', () => {
    const [unit, row] = [...cuts][0];
    const walk = new Walk({ takes: false });
    const vines = thingOf(sources, unit, 'cut');
    // He walks past the tools and up to the curtain; the hands reach for nothing on the way.
    for (const p of route()) if (!walk.go(p, 0.05, () => walk.at === row.from)) break;
    expect(walk.at).toBe(row.from);
    walk.go(vines.centre, 0.7);
    walk.swing(unit, 'main', cutBuildOf(sources, unit).swings * 3);
    walk.swing(unit, 'other', cutBuildOf(sources, unit).swings * 3);
    expect(walk.log).toEqual([]);
    expect(actsIn(walk.events)).not.toContain(row.id);
    expect(walk.vinesOf(unit).cut).toBe(false);
    expect(walk.at).toBe(row.from);
    // He does not get past them: the far end of the unit's path is never reached.
    expect(walk.go(pathOf(unit).slice(-1)[0])).toBe(false);
    expect(walk.at).toBe(row.from);
  });

  it('counts the swings of the hand that holds the machete, whichever hand it is', () => {
    const [unit, row] = [...cuts][0];
    const blade = (row.needs?.inHand ?? [])[0];
    const given = sources.config.hands.items[blade].hand as HandName;
    const other = BOTH.find((h) => h !== given) as HandName;
    const lights = (sources.config.messages.items as { thing: string }[]).map((i) => i.thing).filter((t) => t !== blade);
    const walk = new Walk({ takeWith: { [blade]: other, ...Object.fromEntries(lights.map((t) => [t, given])) } });
    expect(walk.along(route(), () => walk.at === row.from)).toBeNull();
    expect(walk.at).toBe(row.from);
    expect(handsWith(walk.hands, blade)).toEqual([other]);
    walk.go(thingOf(sources, unit, 'cut').centre, 0.7);
    // The hand the config gives the machete is not the one that holds it: its swings cut nothing.
    walk.swing(unit, given, cutBuildOf(sources, unit).swings * 3);
    expect(walk.at).toBe(row.from);
    expect(walk.vinesOf(unit).cut).toBe(false);
    walk.swing(unit, other, cutBuildOf(sources, unit).swings * 3);
    expect(walk.at).toBe(row.to);
    expect(walk.log.filter((l) => l.input.verb === row.verb).map((l) => l.by)).toEqual([unit]);
  });
});
