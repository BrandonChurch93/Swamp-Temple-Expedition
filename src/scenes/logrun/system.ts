// The log run (area 5): the corridor's ground, and the three spiked logs. A log swings as a function of the tick
// alone and never waits for the walker (kit/08-BUILD-ORDER.md, Phase 2, step 3): its time, phase and width are the
// config's and the layout's, and the walk tunes them. A log whose rope was cut lies fallen and stays so; in the
// escape a log that still hangs hangs dead. Which logs are down is the slot, and it follows the walk's table.
//
// The mercy (the deputy's note n3810 of Dec 10, 2026, 6:11 PM MT): the slot counts the set-backs by the logs in one
// visit, and after `units.logrun.build.mercySetBacks` of them the logs that still hang give way: they hang still
// at the far side of their swing, away from the wall the logged line goes along, and touch nobody. The tries
// before that are as they were, and a walker who is never set back carries no count (./mercy.test.ts).
import { HANDS, handsOf, swingShape } from '../../hands/shapes.ts';
import type { Ground, Moving, Place, Shape, System, TickContext, World } from '../../walk/contract.ts';
import { logShape, swingAt, type Swing } from '../../walk/logline.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { allSetBacks, buildWalkTable } from '../../walk/table.ts';
import { actsFrom } from '../../walk/step.ts';
import type { ActRow, WalkTable } from '../../walk/types.ts';
import { topOf } from '../../walk/geometry.ts';
import { sunkAtMake, sunkAtTick } from '../escape/sinking.ts';
import { gritNext, gritOff } from '../escape/grit.ts';
import { rattleNext, rattleOff } from '../escape/shudder.ts';
import { actsOn, areaOf, boundsOf, boxBetween, buildOf, follow, groundOf, grown, handsHolding, holds, kept, meets, reachMarginM, report, slotAt, span, stateRow, swings, thingActs, thingsOf, withMet, type Mechanism, type Reach, type Seen, type Thing } from './blockout.ts';

import { inSceneForm } from './takes.ts';
import type { ReachOf } from '../reach.ts';
import { BY_WALKER, KIND } from './words.ts';
export const UNIT = 'logrun';

/** The slot of the log run: the state of the table it last saw, the logs that lie fallen (their places in the layout's order), and whether the rest hang dead. */
export interface LogRunSlot extends Seen {
  down: number[];
  dead: boolean;
  /** The set-backs by the logs in this visit to the area. Absent while there is none, so that a walker who is never set back has the slot he always had. */
  backs?: number;
}

/** After how many set-backs by the logs in one visit the logs give way (`units.logrun.build.mercySetBacks`). */
export const mercySetBacks = (sources: WalkSources): number => buildOf(sources, UNIT, ['mercySetBacks']).mercySetBacks;

/** True once the logs have given way to this walker: he was set back by them `mercySetBacks` times in this visit. */
export const gaveWay = (slot: LogRunSlot, sources: WalkSources): boolean => (slot.backs ?? 0) >= mercySetBacks(sources);

/** Where a log that has given way hangs still, across the corridor from its rest: the end of its swing away from the wall of the logged line (`walk.build.logLineSide`; the walker's right is +x). */
export const stillAcrossM = (sources: WalkSources, log: number): number => (sources.config.walk.build.logLineSide === 'right' ? -1 : 1) * swingOf(sources).widthM[log];

/** The slot with the count of the set-backs written in, and without the key where it is none. */
function withBacks(slot: LogRunSlot, backs: number): LogRunSlot {
  if ((slot.backs ?? 0) === backs) return slot;
  const { backs: _was, ...rest } = slot;
  return backs > 0 ? { ...rest, backs } : rest;
}

/** The logs: the things of the area that swing, in the layout's order. */
export const logsOf = (sources: WalkSources): Thing[] => thingsOf(sources, UNIT).filter((t) => swings(t.solid));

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

export type LogStands = 'swings' | 'down' | 'dead' | 'still';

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
  if (gaveWay(slot, sources)) return { stands: 'still', shape: logShape(solid, swing.spikeReachM, stillAcrossM(sources, log)) };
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
    const to = stateRow(world.table, row.to)?.area;
    // The visit ends where a row leads out of the area: the count of the set-backs ends with it.
    if (to !== area.id) next = withBacks(next, 0);
    const dead = to === last;
    return dead === next.dead ? next : { ...next, dead };
  },
};

/** The two ropes of each parked log. As in logs.ts, the line from the roof aims at the middle
 * of the displaced log, not its top. Only the length above the spikes can be reached. */
function parkedRopes(world: World): Reach[][] {
  const { sources, table } = world;
  return kept(sources, 'logrun/parked ropes', () => {
    const logs = logsOf(sources);
    const build = buildOf(sources, UNIT, ['parkedRopeDiameterM']);
    const diameter = build.parkedRopeDiameterM;
    const offsets = (build as Record<string, unknown>).parkedRopeOffsetsM;
    if (!Array.isArray(offsets) || offsets.length !== logs.length ||
        !offsets.every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(Number.isFinite) && pair[0] > 0 && pair[1] < 0)) {
      throw new Error('The log run: units.logrun.build.parkedRopeOffsetsM needs one near and far pair per log.');
    }
    const rope = ropeAct(table, sources);
    const margin = reachMarginM(sources);
    const swing = swingOf(sources);
    const ceilings = areaOf(sources, UNIT).solids.filter(s => s.kind === KIND.ceiling && s.size);
    return logs.map((log, i) => {
      const [x, y, z] = log.solid.centre;
      const top = topOf(logShape(log.solid, swing.spikeReachM, 0));
      const across = stillAcrossM(sources, i);
      const reaches: Reach[] = [];
      for (const offset of offsets[i] as number[]) {
        const at = z + offset;
        const roof = Math.min(...ceilings.filter(s => Math.abs(x - s.centre[0]) <= s.size![0] / 2 &&
          Math.abs(at - s.centre[2]) <= s.size![2] / 2).map(s => s.centre[1] - s.size![1] / 2));
        if (!Number.isFinite(roof) || roof <= top) throw new Error(`The log run: no roof above ${log.part} at z ${at}.`);
        const axisX = (height: number) => x + across * (roof - height) / (roof - y);
        // Each short box encloses at most one diameter of rise. Grow it by the usual margin
        // on all sides, keeping the two strands separate but giving both the same part id.
        const count = Math.ceil((roof - top) / diameter);
        const radius = diameter / 2;
        for (let j = 0; j < count; j++) {
          const lo = top + (roof - top) * j / count;
          const hi = top + (roof - top) * (j + 1) / count;
          const shape = boxBetween([Math.min(axisX(lo), axisX(hi)) - radius, lo, at - radius],
            [Math.max(axisX(lo), axisX(hi)) + radius, hi, at + radius]);
          reaches.push({ id: log.part, verb: rope.verb, thing: rope.thing, shape: grown(shape, margin), by: 'tool' });
        }
      }
      return reaches;
    });
  }, table);
}

/** A swinging log keeps the whole width of its swing. Once still, only its two ropes remain. */
export function reachOf(slot: LogRunSlot, world: World): Reach[] {
  const sources = world.sources;
  if (slot.dead) return [];
  if (gaveWay(slot, sources)) return parkedRopes(world).flatMap((pair, i) => slot.down.includes(i) ? [] : pair);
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

/** Select by contact before collapsing the boxes to parts. report still checks the table and
 * makes the act. Without hands, entry is into the union, not across an internal box edge. */
function reportRopes(tick: TickContext, slot: LogRunSlot, done: (reach: Reach, row: ActRow) => void, was?: string[]): string[] {
  const reaches = reachOf(slot, tick.world);
  if (!reaches.length || !gaveWay(slot, tick.world.sources)) return report(tick, reaches, done, was);
  const { verb, thing } = reaches[0];
  const tool = actsFrom(tick.world.table, tick.table().at).find(row => actsOn(row, verb, thing))?.needs?.inHand?.[0];
  if (!tool) return [];
  const hands = handsHolding(tick, tool);
  if (!hands.length) return [];
  const parts = new Map<string, Reach>();
  if (HANDS in tick.before.slots) {
    const blade = swingShape(handsOf(tick.before), tick.world);
    if (!blade) return [];
    for (const r of reaches) if (!parts.has(r.id) && meets(blade, r.shape)) parts.set(r.id, r);
    return report(tick, [...parts.values()], done, was);
  }
  const previous = new Set(was);
  for (const r of reaches) {
    if (hands.some(h => holds(r.shape, tick.before.walker.hands[h].p))) previous.add(r.id);
    if (!parts.has(r.id) && hands.some(h => holds(r.shape, tick.walker.hands[h].p))) parts.set(r.id, r);
  }
  report(tick, [...parts.values()].filter(r => !previous.has(r.id)), done, was);
  return [...parts.keys()];
}

/** How many logs lie fallen in each state a set-back of the logs stands the walker in: the cuts of a rope that lead to it from the one no cut leads to. */
function logsDownAt(table: WalkTable, sources: WalkSources, sills: readonly string[]): Map<string, number> {
  const rope = ropeAct(table, sources);
  const cut = (from: string): string | undefined => actsFrom(table, from).find((a) => a.by === BY_WALKER && a.verb === rope.verb && a.thing === rope.thing)?.to;
  const down = new Map<string, number>();
  let at = sills.find((s) => !sills.some((o) => cut(o) === s));
  for (let n = 0; at !== undefined && !down.has(at); n++) {
    down.set(at, n);
    at = cut(at);
  }
  return down;
}

/**
 * The places of the table's states: the sill at the set-back point, beside the logs to the far face of the piers,
 * past them from there on.
 *
 * With no rope cut the sill ends at the corridor's mouth and the logs begin there. Once a rope is cut its log lies
 * fallen and is walked round (kit/02-SUBJECT.md), and the sill's state after that cut runs on beside the fallen
 * logs, to as far before the next log that hangs as the mouth lies before the first; the logs of that state begin
 * there. So a hand with the blade comes to the next rope from where the table still has its cut (the lead's ruling
 * of Dec 10, 2026, 11:12 PM MT; the deputy's note n3962; ./ropes-desk.test.ts), and the logs that still hang are
 * passed in one go from that line, as all three are from the mouth.
 *
 * The sill runs on so over the corridor's width but for one lane: the lane along the wall of the logged line
 * (`walk.build.logLineSide`), a body wide from where the walk's own line has the body stand off that wall
 * (`walk.build.logLineGapFromWallM`; src/walk/logline.ts), and out to the wall. That lane stays the logs' from the
 * mouth, as it was: who passes the logs along that wall stands beside them from the mouth on and cuts nothing in
 * passing (src/walk/person.test.ts: the person beside the whole take comes to every state the take stands in).
 */
export function placesOf(sources: WalkSources, table: WalkTable): Place[] {
  const area = areaOf(sources, UNIT);
  const b = boundsOf(area);
  const rows = allSetBacks(table).filter((r) => area.obstacles.some((o) => o.name === r.id));
  const piers = area.solids.filter((s) => s.kind === KIND.pillar && s.size !== undefined);
  if (rows.length === 0 || piers.length === 0) throw new Error('The log run: the table has no set-back for it, or world/layout.json no pier.');
  const pierFarZ = Math.min(...piers.map((s) => s.centre[2] - s.size![2] / 2));
  const places: Place[] = [];
  const pasts = new Set<string>();
  const logs = logsOf(sources);
  // The end of a log the walker comes to first: the mouth lies at the greater z.
  const nearEnd = (log: number): number => logs[log].solid.centre[2] + (logs[log].solid.length ?? 0) / 2;
  const down = logsDownAt(table, sources, rows.map((r) => r.to));
  // The wall of the logged line (the walker's right is +x), its inner face, and the edge of the lane along it: a body's width in from where the line stands off the wall.
  const side = sources.config.walk.build.logLineSide === 'right' ? 1 : -1;
  const walls = area.solids.filter((s) => s.kind === KIND.wall && s.size !== undefined && (s.centre[0] - logs[0].solid.centre[0]) * side > 0);
  if (walls.length === 0) throw new Error('The log run: world/layout.json has no wall on the side of the logged line.');
  const wallM = Math.min(...walls.map((s) => Math.abs(s.centre[0] - logs[0].solid.centre[0]) - s.size![0] / 2));
  const edge = logs[0].solid.centre[0] + side * (wallM - sources.config.walk.build.logLineGapFromWallM - sources.config.walk.bodyWidthM);
  for (const row of rows) {
    // The sill lies before the corridor's mouth: as far out from it as the set-back point stands, and as far again.
    const out = Math.abs(row.point[2] - b.max[2]);
    // Where the sill ends and the logs begin: the mouth, moved in by as far as the next log that hangs lies behind the first.
    const next = Math.min(down.get(row.to) ?? 0, logs.length - 1);
    const line = b.max[2] + (nearEnd(next) - nearEnd(0));
    places.push({ state: row.to, shape: span(area, b.max[2], row.point[2] + out) });
    // Past the mouth: the sill's side of the lane's edge, and the lane along the wall, which is the logs'.
    const across = (fromX: number, toX: number): Shape => boxBetween([Math.min(fromX, toX), b.min[1], Math.min(b.max[2], line)], [Math.max(fromX, toX), b.max[1], Math.max(b.max[2], line)]);
    if (line !== b.max[2]) places.push({ state: row.to, shape: across(side > 0 ? b.min[0] : b.max[0], edge) });
    for (const beside of row.obstacle) {
      places.push({ state: beside, shape: span(area, line, pierFarZ) });
      if (line !== b.max[2]) places.push({ state: beside, shape: across(edge, side > 0 ? b.max[0] : b.min[0]) });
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
    const met = reportRopes(tick, slot, (reach, row) => {
      slot = { ...withLogDown(slot, logs.length, logs.findIndex((l) => l.part === reach.id)), at: row.to };
    }, before.met);
    // With the mark of the escape's shudder while the log run's named things rattle (../escape/shudder.ts).
    // And with the marks of the bursts of grit that fall in the log run (../escape/grit.ts).
    return gritNext(rattleNext(sunkAtTick(withMet(follow(mechanism, slot, tick.world, tick.table().at), met), before, tick), before, UNIT, tick), UNIT, tick);
  },
  moving(slot, tick, world): Moving {
    return {
      shapes: logsOf(world.sources).map((log, i) => {
        const { stands, shape } = logAt(slot, i, tick, world);
        return { id: log.name, shape, solid: stands !== 'swings', touch: stands === 'swings',
          ...(stands === 'down' ? { fallenLog: true as const } : {}) };
      }),
      waters: [],
      floors: [],
    };
  },
  // A set-back leaves the logs as they are: those that swing swing on, and a cut log stays down. One by the logs
  // themselves is counted, and at the count of the mercy the logs that hang give way.
  putBack(slot, back) {
    // The shudder's mark is taken away: every thing stands at its place again. The marks of the grit go with it.
    const next = gritOff(rattleOff(follow(mechanism, slot, back.world, back.row.to)));
    const ours = areaOf(back.world.sources, UNIT).obstacles.some((o) => o.name === back.row.id);
    return ours ? withBacks(next, (next.backs ?? 0) + 1) : next;
  },
};

/** What a hand or a tool can reach here as the slot stands, in the form of src/scenes/reach.ts. */
export const reach: ReachOf<LogRunSlot> = (slot, world) => inSceneForm(UNIT, reachOf(slot, world));
