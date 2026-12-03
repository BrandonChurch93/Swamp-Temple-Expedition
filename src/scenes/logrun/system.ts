// The log run (area 5): the corridor's ground, and the three spiked logs. A log swings as a function of the tick
// alone and never waits for the walker (kit/08-BUILD-ORDER.md, Phase 2, step 3): its time, phase and width are the
// config's and the layout's, and the walk tunes them. A log whose rope was cut lies fallen and stays so; in the
// escape a log that still hangs hangs dead. Which logs are down is the slot, and it follows the walk's table.
import type { Ground, Moving, Place, Shape, System, World } from '../../walk/contract.ts';
import { logShape, swingAt, type Swing } from '../../walk/logline.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { allSetBacks, buildWalkTable } from '../../walk/table.ts';
import { actsFrom } from '../../walk/step.ts';
import type { ActRow, WalkTable } from '../../walk/types.ts';
import { topOf } from '../../walk/geometry.ts';
import { sunkAtMake, sunkAtTick } from '../escape/sinking.ts';
import { areaOf, boundsOf, boxBetween, follow, groundOf, grown, reachMarginM, report, slotAt, span, stateRow, thingActs, thingsOf, withMet, type Mechanism, type Reach, type Seen, type Thing } from './blockout.ts';

import { inSceneForm } from './takes.ts';
import type { ReachOf } from '../reach.ts';
import { BY_WALKER, KIND } from './words.ts';
export const UNIT = 'logrun';

/** The slot of the log run: the state of the table it last saw, the logs that lie fallen (their places in the layout's order), and whether the rest hang dead. */
export interface LogRunSlot extends Seen { down: number[]; dead: boolean }

/** The logs: the things of the area that swing, in the layout's order. */
export const logsOf = (sources: WalkSources): Thing[] => thingsOf(sources, UNIT).filter((t) => t.solid.moves && t.solid.travel !== undefined && t.solid.length !== undefined);

/** The swing, from walk.build and the layout: one time, a phase for each log, the width each log travels. */
export function swingOf(sources: WalkSources): Swing {
  const build = sources.config.walk.build;
  const logs = logsOf(sources);
  if (build.logSwingPhaseTurns.length !== logs.length) throw new Error('The log run: walk.build.logSwingPhaseTurns has not one phase for each log of world/layout.json.');
  return { seconds: build.logSwingSeconds, phaseTurns: build.logSwingPhaseTurns, widthM: logs.map((l) => l.solid.travel![0]), spikeReachM: build.logSpikeReachM };
}

/** The top of the corridor's floor. */
function floorTop(sources: WalkSources): number {
  const ground = groundOf(sources, UNIT, []);
  return Math.max(...ground.floors.map((f) => topOf(f.shape)));
}

export type LogStands = 'swings' | 'down' | 'dead';

/** How a log stands with this slot, and its shape at this tick: the spiked log seen from above, where it swings, hangs or lies. */
export function logAt(slot: LogRunSlot, log: number, tick: number, world: World): { stands: LogStands; shape: Shape & { kind: 'box' } } {
  const sources = world.sources;
  const swing = swingOf(sources);
  const solid = logsOf(sources)[log].solid;
  if (slot.down.includes(log)) {
    const lying = logShape(solid, swing.spikeReachM, 0);
    return { stands: 'down', shape: { ...lying, centre: [lying.centre[0], floorTop(sources) + lying.size[1] / 2, lying.centre[2]] } };
  }
  if (slot.dead) return { stands: 'dead', shape: logShape(solid, swing.spikeReachM, 0) };
  return { stands: 'swings', shape: logShape(solid, swing.spikeReachM, swingAt(swing, log, tick * world.tickSeconds)) };
}

/** The act of the table that cuts a rope: the area's one act on a thing. */
function ropeAct(table: WalkTable, sources: WalkSources): { verb: string; thing: string } {
  const acts = thingActs(table, sources, UNIT);
  if (acts.length !== 1) throw new Error(`The log run: the walk's table has ${acts.length} acts on things in its area; one, the cut of a rope, is looked for.`);
  return acts[0];
}

/** The slot with one more log down: the one named, or the nearest that still hangs. */
export function withLogDown(slot: LogRunSlot, count: number, log?: number): LogRunSlot {
  const next = log ?? Array.from({ length: count }, (_, i) => i).find((i) => !slot.down.includes(i));
  return next === undefined || slot.down.includes(next) ? slot : { ...slot, down: [...slot.down, next].sort((a, b) => a - b) };
}

export const mechanism: Mechanism<LogRunSlot> = {
  rest: (world) => ({ at: world.table.first, down: [], dead: false }),
  on(slot, row: ActRow, world) {
    const rope = ropeAct(world.table, world.sources);
    const area = areaOf(world.sources, UNIT);
    let next = slot;
    if (row.area === area.id && row.by === BY_WALKER && row.verb === rope.verb && row.thing === rope.thing) next = withLogDown(next, logsOf(world.sources).length);
    const last = world.table.areas[world.table.areas.length - 1]?.area;
    const dead = stateRow(world.table, row.to)?.area === last;
    return dead === next.dead ? next : { ...next, dead };
  },
};

/** What the machete reaches of the ropes: over each log that still swings, the whole width of its swing, from the log up to the roof. */
export function reachOf(slot: LogRunSlot, world: World): Reach[] {
  const sources = world.sources;
  if (slot.dead) return [];
  const rope = ropeAct(world.table, sources);
  const swing = swingOf(sources);
  const roof = boundsOf(areaOf(sources, UNIT)).max[1];
  const margin = reachMarginM(sources);
  return logsOf(sources).flatMap((log, i): Reach[] => {
    if (slot.down.includes(i)) return [];
    const hung = logShape(log.solid, swing.spikeReachM, 0);
    const half = swing.widthM[i] + hung.size[0] / 2;
    const shape = boxBetween([hung.centre[0] - half, topOf(hung), hung.centre[2] - hung.size[2] / 2], [hung.centre[0] + half, roof, hung.centre[2] + hung.size[2] / 2]);
    return [{ id: log.part, verb: rope.verb, thing: rope.thing, shape: grown(shape, margin), by: 'tool' }];
  });
}

/** The places of the table's states: the sill at the set-back point, beside the logs to the far face of the piers, past them from there on. */
export function placesOf(sources: WalkSources, table: WalkTable): Place[] {
  const area = areaOf(sources, UNIT);
  const b = boundsOf(area);
  const rows = allSetBacks(table).filter((r) => area.obstacles.some((o) => o.name === r.id));
  const piers = area.solids.filter((s) => s.kind === KIND.pillar && s.size !== undefined);
  if (rows.length === 0 || piers.length === 0) throw new Error('The log run: the table has no set-back for it, or world/layout.json no pier.');
  const pierFarZ = Math.min(...piers.map((s) => s.centre[2] - s.size![2] / 2));
  const places: Place[] = [];
  const pasts = new Set<string>();
  for (const row of rows) {
    // The sill lies before the corridor's mouth: as far out from it as the set-back point stands, and as far again.
    const out = Math.abs(row.point[2] - b.max[2]);
    places.push({ state: row.to, shape: span(area, b.max[2], row.point[2] + out) });
    for (const beside of row.obstacle) {
      places.push({ state: beside, shape: span(area, b.max[2], pierFarZ) });
      for (const act of actsFrom(table, beside)) if (act.by === BY_WALKER && act.thing === undefined && !row.obstacle.includes(act.to)) pasts.add(act.to);
    }
  }
  for (const past of pasts) places.push({ state: past, shape: span(area, pierFarZ, b.min[2]) });
  return places;
}

export const system: System<LogRunSlot> = {
  name: UNIT,
  ground: (sources): Ground => groundOf(sources, UNIT, placesOf(sources, buildWalkTable(sources))),
  make: (at) => sunkAtMake(slotAt(mechanism, at.world, at.seed, at.table.at), at),
  step(before, tick) {
    let slot = follow(mechanism, before, tick.world, tick.table().at);
    const logs = logsOf(tick.world.sources);
    const met = report(tick, reachOf(slot, tick.world), (reach, row) => {
      slot = { ...withLogDown(slot, logs.length, logs.findIndex((l) => l.part === reach.id)), at: row.to };
    }, before.met);
    return sunkAtTick(withMet(follow(mechanism, slot, tick.world, tick.table().at), met), before, tick);
  },
  moving(slot, tick, world): Moving {
    return {
      shapes: logsOf(world.sources).map((log, i) => {
        const { stands, shape } = logAt(slot, i, tick, world);
        return { id: log.name, shape, solid: stands !== 'swings', touch: stands === 'swings' };
      }),
      waters: [],
      floors: [],
    };
  },
  // A set-back leaves the logs as they are: those that swing swing on, and a cut log stays down.
  putBack: (slot, back) => follow(mechanism, slot, back.world, back.row.to),
};

/** What a hand or a tool can reach here as the slot stands, in the form of src/scenes/reach.ts. */
export const reach: ReachOf<LogRunSlot> = (slot, world) => inSceneForm(UNIT, reachOf(slot, world));
