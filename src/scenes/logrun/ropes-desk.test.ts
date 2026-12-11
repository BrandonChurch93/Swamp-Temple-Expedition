// A visitor at a desktop cuts all three ropes of the log run (the lead's ruling of Dec 10, 2026, 11:12 PM MT; the
// deputy's notes n3944 and n3962). The kit: "A rope may still be cut, and a cut log drops, stays down and is walked
// round" (kit/02-SUBJECT.md; kit/sheets/logrun.md).
//
// The person is the walker of the near half's own desktop case (tests/scenes/hands-walk.ts): every input of every
// tick is what the page's device (src/capture/desktop.ts) makes of the mouse, the keys, the wheel and the buttons.
// He is stood on the sill by the world's own set-back there, draws the machete from where it rides, and cuts the
// first rope from where he stands. For each next rope he walks beside the fallen logs, between them and the lane
// along the wall, to as far before the next hanging log as the sill's point stands before the first, and swings
// there in the same way. Then he walks on past the piers. Nothing sets him back, and the table refuses nothing.
//
// With no rope cut nothing is changed: the places of the sill, of the logs and past them are the boxes they were,
// and a person who cuts nothing leaves the sill for the logs at the corridor's mouth. After a cut the lane along
// the wall of the logged line is still the logs' from the mouth: who passes along that wall cuts nothing in passing.
import { describe, expect, it, vi } from 'vitest';
import { inside } from '../../walk/geometry.ts';
import { makeState, setBackPresets } from '../../walk/state.ts';
import { actsFrom } from '../../walk/step.ts';
import { allSetBacks, buildWalkTable } from '../../walk/table.ts';
import { SLOW_TEST_MS } from '../../walk/testworld.ts';
import type { Shape, Vec3 } from '../../walk/contract.ts';
import { refusedIn, SEED, sources } from '../../../tests/scenes/checks.ts';
import { DESK_MISS_M, Walk } from '../../../tests/scenes/hands-walk.ts';
import { areaOf, boundsOf, span, thingActs } from './blockout.ts';
import { logsOf, placesOf, reachOf, swingOf, UNIT, type LogRunSlot } from './system.ts';
import { BY_WALKER, KIND, TOOL_IN_HAND } from './words.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const table = buildWalkTable(sources);
const area = areaOf(sources, UNIT);
const bounds = boundsOf(area);
const logs = logsOf(sources);
const body = sources.config.walk.bodyWidthM;
const axis = logs[0].solid.centre[0];
/** The end of a log that the walker comes to first: the mouth lies at the greater z. */
const nearEnd = (log: number): number => logs[log].solid.centre[2] + (logs[log].solid.length ?? 0) / 2;

/** The cut of a rope: the area's one act on a thing. */
const rope = thingActs(table, sources, UNIT)[0];
const cutFrom = (state: string) => actsFrom(table, state).find((a) => a.by === BY_WALKER && a.verb === rope.verb && a.thing === rope.thing);
/** The set-backs of the logs, and the states they stand the walker in: the sill, and the sill after each cut. */
const backs = allSetBacks(table).filter((r) => area.obstacles.some((o) => o.name === r.id));
const sill = backs.map((r) => r.to).find((s) => !backs.some((o) => cutFrom(o.to)?.to === s)) as string;
/** The states a cut leads through, from the sill: one more log down in each. */
const chain: string[] = [sill];
while (cutFrom(chain[chain.length - 1]) && chain.length <= logs.length) chain.push(cutFrom(chain[chain.length - 1])!.to);
const blade = cutFrom(sill)?.needs?.inHand?.[0] as string;
const point = backs.find((r) => r.to === sill)!.point;

const piers = area.solids.filter((s) => s.kind === KIND.pillar && s.size !== undefined);
const pierFarZ = Math.min(...piers.map((s) => s.centre[2] - s.size![2] / 2));
/** The side of the corridor the walk's own line goes along (the walker's right is +x). */
const side = sources.config.walk.build.logLineSide === 'right' ? 1 : -1;
/** Half a log across the corridor, its spikes with it: a cut log lies on the axis. */
const fallenHalf = (logs[0].solid.size?.[0] ?? 0) / 2 + swingOf(sources).spikeReachM;
/** The walk's own line along the wall of the logged line, by the wall's inner face on that side: his body a hair from it. And the edge of the lane along that wall: half a body in from that line. */
const walls = area.solids.filter((s) => s.kind === KIND.wall && s.size !== undefined && (s.centre[0] - axis) * side > 0);
const wallLineX = axis + side * (Math.min(...walls.map((s) => Math.abs(s.centre[0] - axis) - s.size![0] / 2)) - body / 2 - sources.config.walk.build.logLineGapFromWallM);
const laneEdge = wallLineX - side * body / 2;
/** His line beside the fallen logs: half way between as near a fallen log as his body comes and the lane's edge. */
const lineX = (axis + side * (fallenHalf + body / 2) + laneEdge) / 2;
/** Where he stands for the cut of a log's rope: as far before that log as the sill's point stands before the first. */
const standZ = (log: number): number => point[2] + (nearEnd(log) - nearEnd(0));

/** The most swings he gives one rope. */
const SWINGS = 12;
/** How far past the piers he walks at the end, in metres. */
const PAST_M = 1;

const slotOf = (walk: Walk): LogRunSlot => walk.now.slots[UNIT] as LogRunSlot;
const zEnds = (shape: Shape): [number, number] => {
  const box = shape as Extract<Shape, { kind: 'box' }>;
  return [box.centre[2] + box.size[2] / 2, box.centre[2] - box.size[2] / 2];
};

/** The person, stood on the sill by the world's own set-back there. */
function onTheSill(): Walk {
  const walk = new Walk({ page: true, desk: true });
  const preset = setBackPresets(walk.of).map((x) => x.name).find((name) => makeState(walk.of, SEED, name).walker.table.at === sill);
  if (preset === undefined) throw new Error(`no set-back stands the walker in ${sill}`);
  walk.now = makeState(walk.of, SEED, preset);
  return walk;
}

/** Swings of the main hand, the blade in it, up into the reach of the nearest rope that still holds a log, and back to where the hand is carried, until the table has it cut or the swings are over. */
function swingAtRope(walk: Walk): void {
  const from = walk.at;
  for (let i = 0; i < SWINGS && walk.at === from; i++) {
    const reach = reachOf(slotOf(walk), walk.of)[0];
    if (!reach) return;
    const [near] = zEnds(reach.shape);
    const box = reach.shape as Extract<Shape, { kind: 'box' }>;
    const feet = walk.now.walker.feet;
    const at: Vec3 = [feet[0], Math.max(box.centre[1] - box.size[1] / 2 + body / 2, feet[1] + sources.config.walk.eyeHeightM), near - body / 2];
    walk.beat({ main: { at, toward: true } });
    walk.home('main');
  }
}

describe('the ropes of the log run, at a desktop', () => {
  it('a visitor at a desktop cuts all three ropes: the first from the sill, each next one from beside the logs that lie fallen, and walks on past the piers', () => {
    expect(chain).toHaveLength(logs.length + 1);
    const walk = onTheSill();
    expect(walk.at).toBe(sill);
    expect(slotOf(walk).down).toEqual([]);
    if (walk.tools[blade] !== TOOL_IN_HAND) walk.grasp(blade);
    expect(walk.tools[blade]).toBe(TOOL_IN_HAND);
    for (let log = 0; log < logs.length; log++) {
      if (log > 0) {
        // Beside the fallen logs, between them and the lane along the wall, to his place before the next log that hangs.
        const feet = walk.now.walker.feet;
        expect(walk.go([lineX, feet[1], feet[2]]), `to his line before rope ${log + 1}`).toBe(true);
        expect(walk.go([lineX, feet[1], standZ(log)]), `along his line to rope ${log + 1}`).toBe(true);
      }
      swingAtRope(walk);
      expect(slotOf(walk).down, `the logs down after the swings at rope ${log + 1}, he stands in ${walk.at} at z ${walk.now.walker.feet[2].toFixed(2)}`).toEqual(logs.slice(0, log + 1).map((_, i) => i));
      expect(walk.at, `after rope ${log + 1}`).toBe(chain[log + 1]);
    }
    // On, beside the three fallen logs and between the piers.
    const feet = walk.now.walker.feet;
    expect(walk.go([lineX, feet[1], feet[2]])).toBe(true);
    expect(walk.go([lineX, feet[1], pierFarZ - PAST_M])).toBe(true);
    const past = actsFrom(table, chain[logs.length]).find((a) => a.by === BY_WALKER && a.thing === undefined)?.to;
    expect(walk.at).toBe(past);
    expect(slotOf(walk).backs ?? 0).toBe(0);
    expect(walk.events.filter((e) => e.kind === 'setBack')).toEqual([]);
    expect(refusedIn(walk.events)).toEqual([]);
    expect(walk.log.filter((l) => !l.ok)).toEqual([]);
    expect(walk.log.filter((l) => l.input.verb === rope.verb && l.input.thing === rope.thing)).toHaveLength(logs.length);
    expect(walk.missM).toBeLessThanOrEqual(DESK_MISS_M);
  });

  it('with no rope cut nothing is changed: the sill, the logs and the place past them are the boxes they were, and he leaves the sill for the logs at the mouth', () => {
    const places = placesOf(sources, table);
    const of = (state: string) => places.filter((p) => p.state === state).map((p) => p.shape);
    const beside = backs.find((r) => r.to === sill)!.obstacle;
    const out = Math.abs(point[2] - bounds.max[2]);
    expect(of(sill)).toEqual([span(area, bounds.max[2], point[2] + out)]);
    for (const state of beside) expect(of(state), state).toEqual([span(area, bounds.max[2], pierFarZ)]);
    const pasts = beside.flatMap((state) => actsFrom(table, state).filter((a) => a.by === BY_WALKER && a.thing === undefined && !beside.includes(a.to)).map((a) => a.to));
    expect(pasts.length).toBeGreaterThan(0);
    for (const state of pasts) expect(of(state), state).toEqual([span(area, pierFarZ, bounds.min[2])]);
    // Beside every log, hanging, he stands in the place of the logs and not on the sill: the three are passed in one go.
    for (let log = 0; log < logs.length; log++) {
      for (const z of [nearEnd(log), logs[log].solid.centre[2]]) {
        expect(beside.some((state) => of(state).some((s) => inside(s, lineX, z))), `log ${log + 1}, z ${z}`).toBe(true);
        expect(of(sill).some((s) => inside(s, lineX, z)), `log ${log + 1}, z ${z}`).toBe(false);
      }
    }
    // The person who cuts nothing: from the sill to his line and on. The table leaves the sill for the logs with the first step over the mouth.
    const walk = onTheSill();
    const feet = walk.now.walker.feet;
    expect(walk.go([lineX, feet[1], feet[2]])).toBe(true);
    expect(walk.at).toBe(sill);
    walk.go([lineX, feet[1], pierFarZ - PAST_M], 0.05, () => walk.at !== sill);
    expect(beside).toContain(walk.at);
    expect(slotOf(walk).down).toEqual([]);
    const stride = sources.config.walk.walkSpeedMps * walk.of.tickSeconds;
    expect(walk.now.walker.feet[2]).toBeLessThan(bounds.max[2]);
    expect(walk.now.walker.feet[2]).toBeGreaterThanOrEqual(bounds.max[2] - 2 * stride);
  });

  it('after a cut the lane along the wall of the logged line is the logs\' from the mouth, as it was: on the walk\'s own line he stands beside the logs and not on the sill, and beside the fallen logs the sill runs on to before the next log that hangs', () => {
    const places = placesOf(sources, table);
    const of = (state: string) => places.filter((p) => p.state === state).map((p) => p.shape);
    /** A short way in from a line between two places: half his body. */
    const step = body / 2;
    expect(Number.isFinite(wallLineX) && Math.abs(wallLineX - axis) > Math.abs(laneEdge - axis)).toBe(true);
    expect(Math.abs(lineX - axis)).toBeLessThan(Math.abs(laneEdge - axis));
    for (let down = 1; down < logs.length; down++) {
      const state = chain[down];
      const beside = backs.find((r) => r.to === state)!.obstacle;
      const mouth = bounds.max[2];
      const stand = standZ(down);
      for (const z of [mouth - step, (mouth + stand) / 2, stand, nearEnd(down), pierFarZ + step]) {
        // Along the wall: the logs' from the mouth to the piers.
        expect(beside.some((b) => of(b).some((s) => inside(s, wallLineX, z))), `${state}, the wall's lane, z ${z}`).toBe(true);
        expect(of(state).some((s) => inside(s, wallLineX, z)), `${state}, the wall's lane, z ${z}`).toBe(false);
      }
      // Beside the fallen logs: the sill's as far as his place before the next log, the logs' from that log on.
      for (const z of [mouth - step, (mouth + stand) / 2, stand]) {
        expect(of(state).some((s) => inside(s, lineX, z)), `${state}, beside the fallen logs, z ${z}`).toBe(true);
        expect(beside.some((b) => of(b).some((s) => inside(s, lineX, z))), `${state}, beside the fallen logs, z ${z}`).toBe(false);
      }
      for (const z of [nearEnd(down), pierFarZ + step]) {
        expect(of(state).some((s) => inside(s, lineX, z)), `${state}, beside the fallen logs, z ${z}`).toBe(false);
        expect(beside.some((b) => of(b).some((s) => inside(s, lineX, z))), `${state}, beside the fallen logs, z ${z}`).toBe(true);
      }
    }
  });
});
