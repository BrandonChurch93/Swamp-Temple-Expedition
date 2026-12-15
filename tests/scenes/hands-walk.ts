// The walker of the tests of the near half with the hands (tests/scenes/hands-on*.test.ts): a walk stepped a
// tick at a time from the boat, the hands kept where the walker carries them or, from a desktop, where the
// page's own device (src/capture/desktop.ts) puts them. Every act that names a thing is written down with the
// system that reported it. The tests lie in four files so that the long walks run side by side.
import { expect } from 'vitest';
import { DesktopDevice, type DesktopNumbers } from '../../src/capture/desktop.ts';
import { Stream } from '../../src/core/random.ts';
import { MAIN_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { gapToThing } from '../../src/hands/places.ts';
import { handsOf, handsWith } from '../../src/hands/shapes.ts';
import { systems as handSystems } from '../../src/hands/systems.ts';
import { buildOf, thingOf, within } from '../../src/scenes/area.ts';
import { configPaths } from '../../src/scenes/config-paths.ts';
import { cutBuildOf, cutRow, type CutSlot } from '../../src/scenes/cut.ts';
import { discRows, rollTicks, socketShape, UNIT as GATE, type GateBuild, type GateSlot } from '../../src/scenes/gate/system.ts';
import { systems as sceneSystems } from '../../src/scenes/systems.ts';
import { handThroughRow } from '../../src/scenes/water.ts';
import type { HandName, System, TickContext, TickEvent, TickInputs, Vec3, World, WorldState } from '../../src/walk/contract.ts';
import { headingOf, turned } from '../../src/walk/geometry.ts';
import { makeState, makeWorld, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { actsFrom, startWalk, step } from '../../src/walk/step.ts';
import { allStates, outlineOf } from '../../src/walk/table.ts';
import type { ActRow, Input } from '../../src/walk/types.ts';
import { pathOf, SEED, sources, tick } from './checks.ts';

const order = (unit: string) => sources.layout.areas.findIndex((x) => x.unit === unit);
export const NEAR = configPaths.filter((p) => /^units\.[^.]+\.build$/.test(p)).map((p) => p.split('.')[1]).sort((a, b) => order(a) - order(b));
export const BOTH: readonly HandName[] = ['main', 'other'];

/** An act that names a thing, as a system reported it. */
export interface Told { by: string; tick: number; input: Input; ok: boolean }

/**
 * Systems with every act that names a thing written down: who reported it, at which tick, and whether the table held it.
 * The hand drawn through the water (src/scenes/water.ts) changes no state and may go with any act under a surface: it is
 * written down in a list of its own.
 */
function spied(systems: readonly System[], log: Told[], through: Told[]): System[] {
  return systems.map((system) => ({
    ...system,
    step: (slot: unknown, t: TickContext) => system.step(slot, {
      ...t,
      act: (input, where) => {
        const said = t.act(input, where);
        const row = handThroughRow(t.world);
        if (row !== undefined && input.verb === row.verb && input.thing === row.thing) through.push({ by: system.name, tick: t.tick, input, ok: said.ok });
        else if (input.thing !== undefined) log.push({ by: system.name, tick: t.tick, input, ok: said.ok });
        return said;
      },
    }),
  }));
}

/** The units whose vines are cut, each with its row. */
export const cuts = new Map<string, ActRow>();
for (const unit of NEAR) { try { cuts.set(unit, cutRow(makeWorld(sources, sceneSystems), unit).row); } catch { /* a unit without vines */ } }

/** What a beat asks of a hand: a point of the world, closed or open. `toward`: a hand at a desktop goes as near the point as it comes with the head up, and the hands' own reach says whether that is near enough. */
interface Ask { at?: readonly number[]; closed?: boolean; toward?: boolean }
interface Options {
  /** False: the hands take nothing on the way. */
  takes?: boolean;
  /** The hand that takes a thing, where it is not the one the config gives it. */
  takeWith?: Record<string, HandName>;
  /** The rows of the table the hands pass by: a thing left where it lies. */
  leaves?: readonly string[];
  /** True: the page's own world, with the creatures; else the scenes and the hands alone. */
  page?: boolean;
  /** A name: before each point of the way he strays off it, toward a place the stream of that name picks, and comes to the point from there. */
  strays?: string;
  /** True: every input comes from the desktop's own device (src/capture/desktop.ts): its mouse, keys, wheel and buttons. */
  desk?: boolean;
}

/** The desktop's numbers, as the page gives them to its device (src/capture/interface.ts). */
function deskNumbers(): DesktopNumbers {
  const engine = (sources.config as unknown as { engine: Record<string, number> }).engine;
  return {
    eyeHeightM: sources.config.walk.eyeHeightM,
    mouseDegreesPerPixel: engine.desktopMouseDegreesPerPixel,
    pitchLimitDegrees: engine.desktopPitchLimitDegrees,
    loweredHeadM: engine.desktopLoweredHeadM,
    handSideM: engine.desktopHandSideM,
    handDownM: engine.desktopHandDownM,
    handNearM: engine.desktopHandNearM,
    handFarM: engine.desktopHandFarM,
    handWheelStepM: engine.desktopHandWheelStepM,
  };
}

/** What the test lets a person do with the mouse in one tick: so many pixels, and so many notches of the wheel. */
const MOUSE_PIXELS_A_TICK = 100;
const WHEEL_NOTCHES_A_TICK = 2;
/** How far from the place asked for a desktop's hand may come to rest, in metres: half a notch of the wheel and the limits of its aim. */
export const DESK_MISS_M = 0.1;
/** How far off the way a walker who strays heads, in metres, to each side. */
const STRAY_M = 5;
const AIM_KEY: Record<HandName, string> = { main: 'KeyE', other: 'KeyQ' };
const BUTTON: Record<HandName, number> = { main: 0, other: 2 };
const DEG = Math.PI / 180;

interface Aim { yawDeg: number; pitchDeg: number; notches: number }

/** A walk of the near half: the state, stepped a tick at a time, the hands kept where the walker carries them. */
export class Walk {
  readonly log: Told[] = [];
  /** Each time a hand was drawn through the water. */
  readonly through: Told[] = [];
  readonly events: TickEvent[] = [];
  readonly of: World;
  now: WorldState;
  /** Each hand in the rig's frame, whether it is closed, and whether it is where the walker carries it. */
  private carry: Record<HandName, { at: Vec3; closed: boolean; resting: boolean; toward?: boolean }>;
  /** The desktop's device, and what the test knows of it: each hand's aim, which hands are closed, the most a hand missed by. */
  private readonly desk: DesktopDevice | null = null;
  private readonly numbers = deskNumbers();
  private readonly aims: Record<HandName, Aim> = { main: { yawDeg: 0, pitchDeg: 0, notches: 0 }, other: { yawDeg: 0, pitchDeg: 0, notches: 0 } };
  private readonly shut: Record<HandName, boolean> = { main: false, other: false };
  missM = 0;
  /** With free hands: the farthest a hand was put from the head, along the floor, and the lowest it was put above the floor he stands on. */
  armM = 0;
  lowM = Infinity;
  /** The places he strayed toward. */
  readonly strayed: number[][] = [];
  /** The farthest a closing hand was from a thing it took, by the hands' own measure (src/hands/places.ts), by thing and by the state of the table. */
  readonly gripGapM = new Map<string, number>();
  /** The ticks made with the head lowered, by the state of the table. */
  readonly lowered = new Map<string, number>();
  private readonly options: Options;
  /** The points being walked, and how many of them the walker has passed. */
  private way: readonly (readonly number[])[] = [];
  private passed = 0;

  constructor(options: Options = {}) {
    this.options = options;
    this.of = makeWorld(sources, spied(options.page ? gatherSystems() : [...sceneSystems, ...handSystems], this.log, this.through));
    this.now = makeState(this.of, SEED, NEAR[0]);
    this.carry = { main: { at: this.rest('main'), closed: false, resting: true }, other: { at: this.rest('other'), closed: false, resting: true } };
    if (options.desk) this.desk = new DesktopDevice(this.numbers);
  }

  /** How near the walker comes to a thing his hands are to work at: well inside the reach of an arm, which the config gives as the desktop's farthest hand. */
  get nearM(): number { return this.numbers.handFarM * 0.6; }

  get at(): string { return this.now.walker.table.at; }
  /** How many points of the way he walks lie behind him. */
  get behind(): number { return this.passed; }
  get tools() { return this.now.walker.table.tools; }
  get hands() { return handsOf(this.now); }

  /** Where a hand is carried: beside and before the body, below the eyes, in the rig's frame. */
  private rest(hand: HandName): Vec3 {
    const { bodyWidthM, eyeHeightM } = sources.config.walk;
    return [(hand === 'main' ? 1 : -1) * bodyWidthM / 2, eyeHeightM * 0.7, -bodyWidthM];
  }

  /** The desktop's hand: the point it is held from with the head at a height, and the aim that brings it nearest a point of the rig's frame. */
  private aimAt(hand: HandName, at: Vec3, headM: number): { aim: Aim; missM: number; p: Vec3 } {
    const n = this.numbers;
    const side = ((hand === 'main') === (MAIN_HAND_SIDE === 'right') ? 1 : -1) * n.handSideM;
    const from: Vec3 = [side, headM - n.handDownM, 0];
    const v = [at[0] - from[0], at[1] - from[1], at[2] - from[2]];
    const far = Math.hypot(v[0], v[1], v[2]);
    const limit = n.pitchLimitDegrees;
    const bound = (deg: number) => Math.min(limit, Math.max(-limit, deg));
    const aim: Aim = {
      yawDeg: bound(Math.atan2(-v[0], -v[2]) / DEG),
      pitchDeg: bound(Math.asin(Math.min(1, Math.max(-1, v[1] / Math.max(far, 1e-9)))) / DEG),
      notches: Math.round((Math.min(n.handFarM, Math.max(n.handNearM, far)) - n.handNearM) / n.handWheelStepM),
    };
    const reach = n.handNearM + aim.notches * n.handWheelStepM;
    const [yaw, pitch] = [aim.yawDeg * DEG, aim.pitchDeg * DEG];
    const p: Vec3 = [from[0] - Math.sin(yaw) * Math.cos(pitch) * reach, from[1] + Math.sin(pitch) * reach, from[2] - Math.cos(yaw) * Math.cos(pitch) * reach];
    return { aim, missM: Math.hypot(p[0] - at[0], p[1] - at[1], p[2] - at[2]), p };
  }

  /**
   * One beat on the desktop. The hands first, one at a time as a person aims them (its key held, the mouse, the
   * wheel), no faster than the test lets a mouse go; the head is lowered where a hand is asked lower than it
   * reaches standing. Then the buttons, one after the other, and one tick with the turn and the step.
   */
  private deskBeat(move: Partial<Pick<TickInputs, 'move' | 'turnDeg'>>): void {
    const desk = this.desk as DesktopDevice;
    const n = this.numbers;
    const asked = BOTH.filter((h) => !this.carry[h].resting);
    const solve = (headM: number) => asked.map((h) => ({ h, ...this.aimAt(h, this.carry[h].at, headM) }));
    let found = solve(n.eyeHeightM);
    let low = false;
    // A hand that reaches toward a thing stays where it comes to with the head up: it is asked no further.
    for (const f of found) if (this.carry[f.h].toward && f.missM > DESK_MISS_M) { this.carry[f.h].at = f.p; f.missM = 0; }
    if (found.some((f) => f.missM > DESK_MISS_M)) {
      const stooped = solve(n.loweredHeadM);
      if (stooped.some((f) => f.missM > DESK_MISS_M)) {
        const worst = (list: typeof found) => list.map((f) => `${f.h} ${f.missM.toFixed(2)} m`).join(', ');
        throw new Error(`the desktop's hands do not reach what is asked of them in ${this.at}: standing they miss by ${worst(found)}; with the head lowered by ${worst(stooped)}`);
      }
      found = stooped;
      low = true;
    }
    for (const f of found) this.missM = Math.max(this.missM, f.missM);
    const want: Record<HandName, Aim> = { main: { yawDeg: 0, pitchDeg: 0, notches: 0 }, other: { yawDeg: 0, pitchDeg: 0, notches: 0 } };
    for (const f of found) want[f.h] = f.aim;
    const there = (h: HandName) => Math.abs(this.aims[h].yawDeg - want[h].yawDeg) < 1e-9 && Math.abs(this.aims[h].pitchDeg - want[h].pitchDeg) < 1e-9 && this.aims[h].notches === want[h].notches;
    const one = (inputs: TickInputs) => {
      if (low) this.lowered.set(this.at, (this.lowered.get(this.at) ?? 0) + 1);
      this.now = tick(this.now, inputs, this.events, this.of);
    };
    desk.key('KeyC', low);
    desk.key('KeyW', false);
    for (let i = 0; i < 600; i++) {
      const h = BOTH.find((hand) => !there(hand));
      if (!h) break;
      const [aim, to] = [this.aims[h], want[h]];
      const [dYaw, dPitch] = [to.yawDeg - aim.yawDeg, to.pitchDeg - aim.pitchDeg];
      const pixels = Math.hypot(dYaw, dPitch) / n.mouseDegreesPerPixel;
      const share = pixels > MOUSE_PIXELS_A_TICK ? MOUSE_PIXELS_A_TICK / pixels : 1;
      const notches = Math.max(-WHEEL_NOTCHES_A_TICK, Math.min(WHEEL_NOTCHES_A_TICK, to.notches - aim.notches));
      desk.key(AIM_KEY[h], true);
      desk.mouseMove((-dYaw * share) / n.mouseDegreesPerPixel, (-dPitch * share) / n.mouseDegreesPerPixel);
      for (let k = 0; k < Math.abs(notches); k++) desk.wheel(-Math.sign(notches));
      desk.key(AIM_KEY[h], false);
      aim.yawDeg = share < 1 ? aim.yawDeg + dYaw * share : to.yawDeg;
      aim.pitchDeg = share < 1 ? aim.pitchDeg + dPitch * share : to.pitchDeg;
      aim.notches += notches;
      one(desk.take());
    }
    // The turn and the step: a turn wider than the mouse goes in a tick is made standing.
    const turn = move.turnDeg ?? 0;
    const most = MOUSE_PIXELS_A_TICK * n.mouseDegreesPerPixel;
    const turned = Math.max(-most, Math.min(most, turn));
    if (turned !== 0) desk.mouseMove(-turned / n.mouseDegreesPerPixel, 0);
    desk.key('KeyW', (move.move?.forward ?? 0) > 0 && turned === turn);
    // The buttons one after the other, a tick apart, as two fingers press them; the last one in the tick of the turn and the step.
    const due = BOTH.filter((h) => this.carry[h].closed !== this.shut[h]);
    for (const [k, h] of due.entries()) {
      desk.press(BUTTON[h]);
      this.shut[h] = this.carry[h].closed;
      if (k < due.length - 1) one(desk.take());
    }
    const inputs = desk.take();
    // What the device hands in is what was asked of it: a hand that is asked somewhere is there, to within the miss the test allows.
    for (const h of asked) {
      const [p, at] = [inputs.hands[h].p, this.carry[h].at];
      const off = Math.hypot(p[0] - at[0], p[1] - at[1], p[2] - at[2]);
      if (off > DESK_MISS_M + 1e-9) throw new Error(`the desktop's ${h} hand is ${off.toFixed(3)} m from where it was aimed, in ${this.at}`);
    }
    one(inputs);
    desk.key('KeyW', false);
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
      if (a?.at) { this.carry[h].at = this.inRig(a.at); this.carry[h].resting = false; this.carry[h].toward = a.toward === true; }
      if (a?.closed !== undefined) this.carry[h].closed = a.closed;
    }
    if (this.desk) { this.deskBeat(move); return this; }
    const still = stillInputs(this.of);
    for (const h of BOTH) {
      if (this.carry[h].resting) continue;
      const p = this.carry[h].at;
      this.armM = Math.max(this.armM, Math.hypot(p[0] - still.head.p[0], p[2] - still.head.p[2]));
      this.lowM = Math.min(this.lowM, p[1]);
    }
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
    for (const h of hands) { this.carry[h].at = this.rest(h); this.carry[h].resting = true; this.carry[h].toward = false; }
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
      // After a set-back he lets go while the sign runs and until his stand is out (src/walk/state.ts, `stands`): no push, and nothing has stopped him.
      if (this.now.walker.stands || this.now.walker.flashTicks > 0) { this.beat(); continue; }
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
    return actsFrom(this.of.table, this.at).find((a) => a.by === 'walker' && a.gives !== undefined && this.tools[a.gives] === 'found' && !(this.options.leaves ?? []).includes(a.id));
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

  /** Writes down how far the hands that are about to close on a thing are from it. */
  private gapOf(tool: World['table']['tools'][number], hands: readonly HandName[]): void {
    const pose = this.hands.things[tool.id].pose;
    if (!pose) return;
    const key = `${tool.id} in ${this.at}`;
    for (const h of hands) this.gripGapM.set(key, Math.max(this.gripGapM.get(key) ?? 0, gapToThing(this.of, tool, pose, this.hands.hands[h].pose.p)));
  }

  /** The hands close on a thing where it waits, rides or lies: one hand, or both for a thing of both. */
  grasp(id: string, hand?: HandName): this {
    const tool = this.of.table.tools.find((t) => t.id === id);
    if (!tool) throw new Error(`no thing ${id}`);
    if (tool.hands > 1) {
      const at = this.sides(id);
      this.beat({ main: { at: at.main, closed: false, toward: true }, other: { at: at.other, closed: false, toward: true } });
      this.gapOf(tool, BOTH);
      this.beat({ main: { closed: true }, other: { closed: true } });
      // Lifted, it is carried where the hands are carried.
      return this.home('main', 'other');
    }
    const h = hand ?? this.options.takeWith?.[id] ?? (sources.config.hands.items[id].hand as HandName);
    const p = this.hands.things[id].pose?.p as Vec3;
    this.beat({ [h]: { at: p, closed: false, toward: true } });
    this.gapOf(tool, [h]);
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
      this.go(this.hands.things[take.gives].pose?.p as Vec3, this.nearM);
      this.grasp(take.gives);
      expect(this.tools[take.gives], `${take.gives} taken`).toBe('hand');
      return true;
    }
    const unit = this.vines();
    if (unit !== undefined) {
      const row = cuts.get(unit) as ActRow;
      this.go(thingOf(sources, unit, 'cut').centre, this.nearM);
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
    if (this.at === fit.from && this.tools[fit.thing as string] !== 'hand') {
      // He has come without the disc. He tries the socket with empty hands first: what he carries goes where it
      // rides, both hands close at the socket and let go there, and nothing is fitted. Then he walks back for it.
      for (const t of this.of.table.tools) if (handsWith(this.hands, t.id).length > 0) this.stow(t.id);
      this.go(socket, this.nearM);
      this.beat({ main: { at: beside(1, 0), closed: false }, other: { at: beside(-1, 0), closed: false } });
      this.beat({ main: { closed: true }, other: { closed: true } });
      this.beat({ main: { closed: false }, other: { closed: false } });
      this.home('main', 'other');
      expect((this.now.slots[GATE] as GateSlot).disc, 'the socket after empty hands let go at it').toBe('none');
      expect(this.at).toBe(fit.from);
      this.fetch();
      return true;
    }
    if (this.at === fit.from) {
      this.go(socket, this.nearM);
      // The disc is carried to the socket and let go there.
      this.beat({ main: { at: beside(1, 0) }, other: { at: beside(-1, 0) } });
      this.beat({ main: { closed: false }, other: { closed: false } });
      return true;
    }
    if (this.at === turn.from) {
      const home = buildOf<GateBuild>(sources, GATE).disc.turnHomeDeg;
      for (let deg = 0; deg <= home + 10 && this.at === turn.from; deg += 5) this.beat({ main: { at: beside(1, deg), closed: true }, other: { at: beside(-1, deg), closed: true } });
      this.beat({ main: { closed: false }, other: { closed: false } });
      this.home('main', 'other');
      for (let i = 0; i <= rollTicks(this.of); i++) this.beat();
      return true;
    }
    return false;
  }

  /**
   * The way back for a thing left behind: back along the points already passed until the hands can take it, the
   * taking, and the same points forward again to where he turned round.
   */
  private fetch(): void {
    const back = this.way.slice(0, this.passed).reverse();
    let went = 0;
    while (went < back.length && this.taking() === undefined && this.go(back[went], 0.05, () => this.taking() !== undefined)) went += 1;
    if (this.taking() === undefined) throw new Error(`the way back finds nothing to take: he stands at ${this.now.walker.feet.map((v) => v.toFixed(2)).join(', ')} in ${this.at}`);
    this.business();
    for (const p of back.slice(0, went).reverse()) this.go(p);
  }

  /** Off the way: toward a place up to `STRAY_M` to any side of where he stands, until he is there, something stops him or the hands have something to do. */
  private stray(stream: Stream, until: () => boolean): void {
    const feet = this.now.walker.feet;
    const off = () => (stream.uint32() / 2 ** 32 - 0.5) * 2 * STRAY_M;
    this.strayed.push([feet[0] + off(), feet[1], feet[2] + off()]);
    this.go(this.strayed[this.strayed.length - 1], 0.05, () => until() || this.due());
  }

  /** Walks the route's points, doing what the hands have to do on the way, until `until` holds. Returns where he was stopped, if he was. */
  along(points: readonly (readonly number[])[], until: () => boolean = () => false): string | null {
    this.way = points;
    const stream = this.options.strays === undefined ? null : new Stream(SEED, this.options.strays);
    for (const [n, p] of points.entries()) {
      this.passed = n;
      if (stream && n > 0 && !until()) this.stray(stream, until);
      let back = 0;
      for (let i = 0; i < 40; i++) {
        if (until()) return null;
        if (this.go(p, 0.05, () => until() || this.due())) break;
        if (until()) return null;
        if (this.business()) continue;
        // Strayed to where the straight line to the point is shut: he finds the way again at the points behind him.
        if (stream && back < n && back < 3) { back += 1; this.go(points[n - back], 0.05, () => until() || this.due()); continue; }
        if (!this.business()) return `stopped at ${this.now.walker.feet.map((v) => v.toFixed(2)).join(', ')} in ${this.at}, on the way to ${p.join(', ')}`;
      }
    }
    return null;
  }
}

export const unitOf = new Map(allStates(makeWorld(sources, sceneSystems).table).map((s) => [s.id, s.unit]));
export const isNear = (stateId: string) => NEAR.includes(unitOf.get(stateId) as string);

/** The outline of the route up to the first state beyond the near half: its acts, and the table as it stands there. */
export function outline(of: World) {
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
export function route(): number[][] {
  const next = sources.layout.areas[order(NEAR[NEAR.length - 1]) + 1].unit;
  return [...NEAR.flatMap((unit) => pathOf(unit)), ...pathOf(next).slice(0, 2)];
}
