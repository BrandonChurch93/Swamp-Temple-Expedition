// The one state and its tick (./contract.ts): made from the config, the layout, a seed and a preset, and
// stepped one tick from the inputs of that tick. No drawing, no clock of the wall, no unseeded chance.
import { Stream } from '../core/random.ts';
import type {
  Ground, HandName, MakeContext, Moving, Pose, PutBackContext, Stepped, System, TickContext, TickEvent, TickInputs, Vec3, WalkerPart, World, WorldState,
} from './contract.ts';
import { facing, headingOf, inside, quatOfYaw, quatTimes, topOf, turned, yawOf } from './geometry.ts';
import type { WalkSources } from './sources.ts';
import { actsFrom, play, startWalk, step as stepTable } from './step.ts';
import { allActs, allBeats, allMechanisms, allSetBacks, allStates, buildWalkTable, outlineOf } from './table.ts';
import type { ActRow, BeatRow, Input, MechanismRow, SetBackRow, StateRow, StepResult, Walker } from './types.ts';

const HANDS: readonly HandName[] = ['main', 'other'];

/** What the walk looks up in the table at a tick, made once a world. */
interface Index {
  states: Map<string, StateRow>;
  acts: Map<string, ActRow>;
  mechanisms: Map<string, MechanismRow>;
  beatsByAct: Map<string, BeatRow[]>;
  setBackFor: Map<string, SetBackRow>;
  cues: Set<string>;
}
const indexes = new WeakMap<World, Index>();

function indexOf(world: World): Index {
  let ix = indexes.get(world);
  if (ix) return ix;
  const t = world.table;
  ix = { states: new Map(), acts: new Map(), mechanisms: new Map(), beatsByAct: new Map(), setBackFor: new Map(), cues: new Set(world.sources.cues.map((c) => c.id)) };
  for (const s of allStates(t)) ix.states.set(s.id, s);
  for (const r of allActs(t)) ix.acts.set(r.id, r);
  for (const m of allMechanisms(t)) ix.mechanisms.set(`${m.area}/${m.id}`, m);
  for (const b of allBeats(t)) if ('act' in b.on) ix.beatsByAct.set(b.on.act, [...(ix.beatsByAct.get(b.on.act) ?? []), b]);
  for (const sb of allSetBacks(t)) for (const s of sb.obstacle) ix.setBackFor.set(s, sb);
  indexes.set(world, ix);
  return ix;
}

/** The fixed part of the walk: the table, the systems and their ground, from the loaded sources. */
export function makeWorld(sources: WalkSources, systems: readonly System[]): World {
  const names = new Set<string>();
  for (const s of systems) {
    if (names.has(s.name)) throw new Error(`The walk: two systems are named \`${s.name}\`.`);
    names.add(s.name);
  }
  const ground: Ground = { floors: [], solids: [], waters: [], places: [] };
  for (const s of systems) {
    const g = s.ground?.(sources);
    if (!g) continue;
    ground.floors.push(...g.floors);
    ground.solids.push(...g.solids);
    ground.waters.push(...g.waters);
    ground.places.push(...g.places);
  }
  const hz = sources.config.clock.tickHz;
  if (!(hz > 0)) throw new Error('The walk: clock.tickHz is no rate.');
  return { sources, table: buildWalkTable(sources), systems, ground, tickSeconds: 1 / hz };
}

/** The slot of a system in a state, as the type its owner declares for it. */
export function slotOf<S>(state: WorldState, name: string): S {
  if (!(name in state.slots)) throw new Error(`The walk: the state has no slot \`${name}\`.`);
  return state.slots[name] as S;
}

const streamOf = (seed: number, system: string, at: string) => (part?: string) => new Stream(seed, `${system}/${at}${part === undefined ? '' : `/${part}`}`);

/** The floor under a point of the plan: the highest top among the floors it lies in, or null where there is none. */
export function floorAt(ground: Pick<Ground, 'floors'>, x: number, z: number): number | null {
  let top: number | null = null;
  for (const f of ground.floors) {
    if (!inside(f.shape, x, z)) continue;
    const y = topOf(f.shape);
    if (top === null || y > top) top = y;
  }
  return top;
}

/** The surface of the water at a point of the plan, among the waters given: the highest, or null. */
function waterAt(waters: readonly { shape: Parameters<typeof inside>[0] }[], x: number, z: number): number | null {
  let top: number | null = null;
  for (const w of waters) {
    if (!inside(w.shape, x, z)) continue;
    const y = topOf(w.shape);
    if (top === null || y > top) top = y;
  }
  return top;
}

/** A pose of the rig's frame, in the world's. */
function inWorld(pose: Pose, rig: WalkerPart['rig']): Pose {
  const [x, z] = turned(pose.p[0], pose.p[2], rig.yawDeg);
  return { p: [rig.p[0] + x, rig.p[1] + pose.p[1], rig.p[2] + z], q: quatTimes(quatOfYaw(rig.yawDeg), pose.q) };
}

/** The moving shapes and waters of every system, as they stand in a state. */
export function movingOf(world: World, state: WorldState): { system: string; moving: Moving }[] {
  const out: { system: string; moving: Moving }[] = [];
  for (const s of world.systems) if (s.moving) out.push({ system: s.name, moving: s.moving(state.slots[s.name], state.tick, world) });
  return out;
}

/** The walker's part with the poses of an input laid on a rig, and the water read at the feet. */
function placed(world: World, rig: WalkerPart['rig'], inputs: Pick<TickInputs, 'head' | 'hands' | 'grip'>, rest: Pick<WalkerPart, 'gait' | 'flashTicks' | 'table'>, waters: readonly { shape: Parameters<typeof inside>[0] }[]): WalkerPart {
  const head = inWorld(inputs.head, rig);
  const feet: Vec3 = [head.p[0], rig.p[1], head.p[2]];
  const waterYM = waterAt(waters, feet[0], feet[2]);
  const wet = waterYM !== null && waterYM > feet[1];
  const sb = indexOf(world).setBackFor.get(rest.table.at);
  return {
    rig: { p: [...rig.p], yawDeg: rig.yawDeg },
    head,
    hands: { main: inWorld(inputs.hands.main, rig), other: inWorld(inputs.hands.other, rig) },
    grip: { main: inputs.grip.main, other: inputs.grip.other },
    feet,
    waterYM: wet ? waterYM : null,
    depthM: wet ? waterYM - feet[1] : 0,
    gait: rest.gait,
    setBack: sb ? { id: sb.id, point: [sb.point[0], sb.point[1], sb.point[2]] } : null,
    flashTicks: rest.flashTicks,
    table: rest.table,
  };
}

/** The inputs of a walker who stands still: the head at the config's eye height, the hands beside it, nothing asked for. */
export function stillInputs(world: World): TickInputs {
  const eye = world.sources.config.walk.eyeHeightM;
  const at = (): Pose => ({ p: [0, eye, 0], q: [0, 0, 0, 1] });
  return { head: at(), hands: { main: at(), other: at() }, grip: { main: false, other: false }, move: { forward: 0, right: 0, run: false }, turnDeg: 0 };
}

/** The state of the table at a preset: the start, or the outline played until the walker first stands in the preset's unit. */
export function tableAt(world: World, seed: number, preset: string): Walker {
  const t = world.table;
  let w = startWalk(t, seed).walker;
  const ix = indexOf(world);
  const unit = preset.split('.')[0];
  if (!Object.hasOwn(world.sources.config.units, unit)) return w;
  for (const input of outlineOf(t)) {
    if (ix.states.get(w.at)?.unit === unit) return w;
    const r = play(t, w, [input]);
    w = r.walker;
  }
  return ix.states.get(w.at)?.unit === unit ? w : startWalk(t, seed).walker;
}

/** Where a preset places the walker: the first point of the path of the preset's unit, or of the route. */
function rigAt(world: World, preset: string): WalkerPart['rig'] {
  const areas = world.sources.layout.areas;
  const unit = preset.split('.')[0];
  const area = areas.find((a) => a.unit === unit && a.path.length > 0) ?? areas.find((a) => a.path.length > 0);
  const p = area?.path[0].p ?? [0, 0, 0];
  const next = area?.path[1]?.p;
  const y = floorAt(world.ground, p[0], p[2]) ?? p[1];
  return { p: [p[0], y, p[2]], yawDeg: next ? headingOf(next[0] - p[0], next[2] - p[2]) : 0 };
}

/** Makes the whole state: the world's fixed part, a seed and a preset in; the state at tick 0 out. */
export function makeState(world: World, seed: number, preset: string): WorldState {
  const table = tableAt(world, seed, preset);
  const walker = placed(world, rigAt(world, preset), stillInputs(world), { gait: 'still', flashTicks: 0, table }, world.ground.waters);
  const slots: WorldState['slots'] = {};
  for (const s of world.systems) {
    const at: MakeContext = { world, seed, preset, table, walker, stream: streamOf(seed, s.name, `preset/${preset}`) };
    slots[s.name] = s.make(at);
  }
  return { tick: 0, seed, preset, walker, slots };
}

/** The cues that a step of the table sets off, each with the row that names it. */
function cuesOf(world: World, r: StepResult, met?: string): { cue: string; from: string }[] {
  const ix = indexOf(world);
  const out: { cue: string; from: string }[] = [];
  const row = r.act === undefined ? undefined : ix.acts.get(r.act);
  if (r.ok && row) {
    for (const cue of row.cues ?? []) out.push({ cue, from: row.id });
    for (const b of ix.beatsByAct.get(row.id) ?? []) for (const cue of b.cues ?? []) out.push({ cue, from: `${b.creature}/${b.does}` });
  }
  for (const e of r.events) {
    if (e.kind === 'mechanism') for (const cue of ix.mechanisms.get(`${e.area}/${e.id}`)?.cues ?? []) out.push({ cue, from: e.id });
    if (e.kind === 'setBack') { out.push({ cue: e.cue, from: e.id }); out.push({ cue: e.returnCue, from: e.id }); }
    if (e.kind === 'free') {
      const free = world.table.free.find((f) => f.id === e.id);
      const meets = free?.meets ?? [];
      const byWhatItMet = new Set(meets.map((m) => m.cue));
      for (const cue of e.cues) {
        if (byWhatItMet.has(cue) && met !== undefined && !meets.some((m) => m.cue === cue && m.what === met)) continue;
        out.push({ cue, from: e.id });
      }
    }
  }
  return out;
}

/** Where a set-back's row faces, from the obstacle of that name in world/layout.json. */
function facesOf(world: World, row: SetBackRow, fallback: number): number {
  for (const a of world.sources.layout.areas) {
    const o = a.obstacles.find((x) => x.name === row.id);
    if (o?.faces && Math.hypot(o.faces[0], o.faces[2]) > 0) return headingOf(o.faces[0], o.faces[2]);
  }
  return fallback;
}

/** Steps the state one tick: the state of the tick before and the inputs of this tick in; the state and what happened out. */
export function stepState(world: World, before: WorldState, inputs: TickInputs): Stepped {
  const ix = indexOf(world);
  const cfg = world.sources.config;
  const tick = before.tick + 1;
  const events: TickEvent[] = [];
  const was = movingOf(world, before);
  const waters = [...world.ground.waters, ...was.flatMap((m) => m.moving.waters)];
  const floors = [...world.ground.floors, ...was.flatMap((m) => m.moving.floors)];

  // 1. The walker turns and moves.
  const rig: WalkerPart['rig'] = { p: [...before.walker.rig.p], yawDeg: before.walker.rig.yawDeg + inputs.turnDeg };
  const [hx, hz] = turned(inputs.head.p[0], inputs.head.p[2], rig.yawDeg);
  const share = Math.min(1, Math.hypot(inputs.move.forward, inputs.move.right));
  let gait: WalkerPart['gait'] = 'still';
  if (share > 0) {
    const wet = before.walker.waterYM !== null;
    gait = wet ? 'wade' : inputs.move.run ? 'run' : 'walk';
    const speed = wet ? cfg.walk.wadeSpeedMps : inputs.move.run ? cfg.walk.runSpeedMps : cfg.walk.walkSpeedMps;
    const yaw = rig.yawDeg + yawOf(inputs.head.q);
    const [fx, fz] = facing(yaw);
    const [rx, rz] = turned(1, 0, yaw);
    const length = Math.hypot(inputs.move.forward, inputs.move.right);
    const d = (share * speed * world.tickSeconds) / length;
    const dx = (fx * inputs.move.forward + rx * inputs.move.right) * d;
    const dz = (fz * inputs.move.forward + rz * inputs.move.right) * d;
    // He cannot leave the floors: the whole step, or the part of it along x or along z that stays on one.
    for (const [mx, mz] of [[dx, dz], [dx, 0], [0, dz]]) {
      const y = floorAt({ floors }, rig.p[0] + hx + mx, rig.p[2] + hz + mz);
      if (y === null) continue;
      rig.p = [rig.p[0] + mx, y, rig.p[2] + mz];
      break;
    }
  }
  let table = before.walker.table;
  let walker = placed(world, rig, inputs, { gait, flashTicks: Math.max(0, before.walker.flashTicks - 1), table }, waters);

  // 2. Every system steps.
  let asked: { system: string; by: string } | null = null;
  const slots: WorldState['slots'] = {};
  const gripped = { main: inputs.grip.main && !before.walker.grip.main, other: inputs.grip.other && !before.walker.grip.other };
  const letGo = { main: !inputs.grip.main && before.walker.grip.main, other: !inputs.grip.other && before.walker.grip.other };
  for (const s of world.systems) {
    const ctx: TickContext = {
      world, seed: before.seed, tick, inputs, before, walker, gripped, letGo,
      table: () => table,
      stream: streamOf(before.seed, s.name, `tick/${tick}`),
      act(input: Input, where?: { p?: Vec3; met?: string }): StepResult {
        const r = stepTable(world.table, table, input);
        if (r.ok) table = r.walker;
        else events.push({ kind: 'refused', system: s.name, what: `${input.verb}${input.thing === undefined ? '' : ` ${input.thing}`}`, why: r.why ?? '' });
        for (const event of r.events) events.push({ kind: 'table', ...(r.act === undefined ? {} : { act: r.act }), event });
        for (const c of cuesOf(world, r, where?.met)) events.push({ kind: 'cue', ...c, ...(where?.p ? { p: where.p } : {}) });
        return r;
      },
      setBack(by: string): boolean {
        if (!ix.setBackFor.has(table.at)) {
          events.push({ kind: 'refused', system: s.name, what: `set-back (${by})`, why: `the table has no set-back in \`${table.at}\`` });
          return false;
        }
        asked ??= { system: s.name, by };
        return true;
      },
      cue(id: string, p?: Vec3): void {
        if (!ix.cues.has(id)) throw new Error(`The walk: \`${s.name}\` sets off \`${id}\`, which is no cue of the sound list.`);
        events.push({ kind: 'cue', cue: id, from: s.name, ...(p ? { p } : {}) });
      },
    };
    slots[s.name] = s.step(before.slots[s.name], ctx);
  }
  walker = { ...walker, table };
  let state: WorldState = { tick, seed: before.seed, preset: before.preset, walker, slots };

  // 3. What moves, as it stands now. A floor that moved carries the walker who stood on it.
  const now = movingOf(world, state);
  const stoodOn = was.flatMap((m) => m.moving.floors).find((f) => inside(f.shape, before.walker.feet[0], before.walker.feet[2]) && topOf(f.shape) === before.walker.feet[1]);
  const carriedTo = stoodOn && now.flatMap((m) => m.moving.floors).find((f) => f.id === stoodOn.id);
  if (stoodOn && carriedTo) {
    const d = [0, 1, 2].map((i) => carriedTo.shape.centre[i] - stoodOn.shape.centre[i]);
    if (d.some((v) => v !== 0)) {
      walker = placed(world, { p: [rig.p[0] + d[0], rig.p[1] + d[1], rig.p[2] + d[2]], yawDeg: rig.yawDeg }, inputs, { gait, flashTicks: walker.flashTicks, table }, waters);
      state = { ...state, walker };
    }
  }
  // A shape that meets the body is a touch.
  const half = cfg.walk.bodyWidthM / 2;
  for (const { system, moving } of now) {
    for (const m of moving.shapes) {
      if (!meetsBody(m.shape, walker, half)) continue;
      events.push({ kind: 'touch', system, shape: m.id });
      if (!m.touch) continue;
      if (ix.setBackFor.has(table.at)) asked ??= { system, by: m.id };
      else events.push({ kind: 'refused', system, what: `set-back (${m.id})`, why: `the table has no set-back in \`${table.at}\`` });
    }
  }

  // 4. The set-back.
  if (asked !== null) {
    const by: { system: string; by: string } = asked;
    const danger = actsFrom(world.table, table.at).find((r) => r.by === 'danger');
    const row = ix.setBackFor.get(table.at);
    if (danger && row) {
      const r = stepTable(world.table, table, { verb: danger.verb, ...(danger.thing === undefined ? {} : { thing: danger.thing }) });
      if (r.ok) {
        table = r.walker;
        const point: Vec3 = [row.point[0], row.point[1], row.point[2]];
        for (const event of r.events) if (event.kind !== 'setBack') events.push({ kind: 'table', act: danger.id, event });
        for (const c of cuesOf(world, r)) events.push({ kind: 'cue', ...c, p: point });
        const flashTicks = Math.round(cfg.danger.flashSeconds / world.tickSeconds);
        events.push({ kind: 'setBack', id: row.id, cause: row.cause, point, by: by.by, flashSeconds: cfg.danger.flashSeconds, flashTicks });
        // The body stands on the point: the rig is put so that the head is over it.
        const yawDeg = facesOf(world, row, rig.yawDeg);
        const [ox, oz] = turned(inputs.head.p[0], inputs.head.p[2], yawDeg);
        const back = placed(world, { p: [point[0] - ox, point[1], point[2] - oz], yawDeg }, inputs, { gait: 'still', flashTicks, table }, waters);
        const put: WorldState['slots'] = {};
        for (const s of world.systems) {
          const ctx: PutBackContext = { world, seed: before.seed, tick, before, walker: back, row, stream: streamOf(before.seed, s.name, `back/${tick}`) };
          put[s.name] = s.putBack ? s.putBack(slots[s.name], ctx) : slots[s.name];
        }
        state = { ...state, walker: back, slots: put };
      }
    }
  }
  return { state, events };
}

/** Whether a shape meets the walker's body: round, seen from above, from the floor to the head. */
export function meetsBody(shape: Parameters<typeof inside>[0], walker: Pick<WalkerPart, 'feet' | 'head'>, halfWidthM: number): boolean {
  const lowM = shape.kind === 'box' ? shape.centre[1] - shape.size[1] / 2 : shape.centre[1] - shape.heightM / 2;
  if (topOf(shape) < walker.feet[1] || lowM > walker.head.p[1]) return false;
  const dx = walker.feet[0] - shape.centre[0];
  const dz = walker.feet[2] - shape.centre[2];
  if (shape.kind === 'round') return Math.hypot(dx, dz) <= shape.radiusM + halfWidthM;
  const [lx, lz] = turned(dx, dz, -shape.turnYDeg);
  const ex = Math.max(0, Math.abs(lx) - shape.size[0] / 2);
  const ez = Math.max(0, Math.abs(lz) - shape.size[2] / 2);
  return Math.hypot(ex, ez) <= halfWidthM;
}
