// The spider as a grey rig (kit/08-BUILD-ORDER.md, Phase 2, step 5): the checks of kit/03-METHOD.md, The
// creatures, at every tick of every action; its place in the fight from world/layout.json; every line of its
// `does` played, each started by the table; and the two acts it reports. Each check is shown once failing on a
// broken copy of what it guards.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { faultsOf } from '../../src/core/draw.ts';
import type { Vec3, World, WorldState } from '../../src/walk/contract.ts';
import { makeState, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { beatTicks, spiderDropTicks } from '../../src/walk/timing.ts';
import { distFlat, dot, len, solveLeg, sub } from '../../src/creatures/math.ts';
import { bodyShapes, spiderShapes } from '../../src/creatures/reach.ts';
import { beatOf, beatsOf, creatureOf } from '../../src/creatures/table.ts';
import { SPIDER_BOXES, SPIDER_PART, boxes, drawing } from '../../src/creatures/spider/draw.ts';
import { PAIRS, SIDES, SPIDER, SPIDER_DOES, buckle01, spiderNumbers, spiderPose, type SpiderAction, type SpiderPose, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { abdomenFaults, abdomenHeldFaults, abdomenUnderMm, actFaults, ballFaults, bodyFaults, buckleFaults, dropFaults, fangsShownFaults, floorFaults, followFaults, holdLifeFaults, jointFaults, kneesOutFaults, limitsOf, measuredFaults, ontoWalkerFaults, plantAgainFaults, reachFaults, sameFrameFaults, slideFaults, spiderTicks, stumbleFaults, touchFaults, unisonFaults, standOffCueFaults } from './checks.ts';
import { ROOT, atCutWebs, fighter, hallWorld, inputsOf, run, sources, type Drive, type Tick } from './hall.ts';

/** The action each line of `does` starts, by the line's first words. */
const ACTION_OF: Record<keyof typeof SPIDER_DOES, SpiderAction> = { drops: 'drop', comes: 'come', rears: 'rear', strikes: 'strike', standsOff: 'standOff', flinches: 'flinch', falls: 'fall' };
/** Every action of the rig: those the lines start, and what lies between them. */
const ACTIONS: SpiderAction[] = ['webs', 'drop', 'land', 'come', 'rear', 'strike', 'standOff', 'flinch', 'hurt', 'fall', 'fallen'];
/** The hind leg of the left side: one that no pose lifts, so that a broken copy of a planted foot can be made at any tick on the floor. */
const BACK_LEG = PAIRS - 1;
/** The longest run of a test, in ticks: the tests' own. */
const MAX_TICKS = 1500;

interface Played { world: World; ticks: Tick[] }
const runs: Record<string, Played> = {};
const limits = limitsOf();
const seed = sources.config.seed;

/** The ticks at which an action begins in a run. */
const begins = (ticks: readonly Tick[], action: SpiderAction): number[] => ticks.filter((t, i) => t.spider.action === action && (i === 0 || ticks[i - 1].spider.action !== action)).map((t) => t.state.tick);
const tableActs = (ticks: readonly Tick[], act: string): number[] => ticks.filter((t) => t.events.some((e) => e.kind === 'table' && e.act === act && (e.event.kind === 'hit' || e.event.kind === 'beat'))).map((t) => t.state.tick);
const withFeet = (ticks: readonly Tick[]) => ticks.map((t) => ({ tick: t.state.tick, spider: t.spider, feet: t.state.walker.feet as Vec3 }));
const withEvents = (ticks: readonly Tick[]) => ticks.map((t) => ({ tick: t.state.tick, events: t.events }));

/** How long the five plays of the fight may take on a busy machine, in milliseconds: the test's own (the runner gives a hook 10 s where none is said). */
const PLAYS_MS = 600000;

beforeAll(() => {
  const play = (apart: boolean, how: Parameters<typeof fighter>[1]): Played => {
    const world = hallWorld(apart);
    return { world, ticks: run(world, atCutWebs(world, seed), MAX_TICKS, fighter(world, how)) };
  };
  // The fight as the outline has it; the same with the two places of the fight as one; with the lantern held up to
  // the first rear; a walker who never steps back; and one who steps back and never hits.
  runs.fight = play(true, { hits: true, stepsBack: true });
  runs.onePlace = play(false, { hits: true, stepsBack: true });
  runs.lantern = play(true, { hits: true, stepsBack: true, lamp: true });
  runs.caught = play(true, { hits: false, stepsBack: false });
  runs.noHit = play(true, { hits: false, stepsBack: true });
  // The walker who never steps back, and who keeps his push through the stand of each set-back.
  runs.holdsOn = play(true, { hits: false, stepsBack: false, holdsOn: true });
}, PLAYS_MS);

describe('the spider: the checks of the method on a legged rig', () => {
  it('goes through every action in the runs of these tests, and ends fallen where the walker fights it down', () => {
    const seen = new Set(Object.values(runs).flatMap((r) => r.ticks.map((t) => t.spider.action)));
    expect(ACTIONS.filter((a) => !seen.has(a))).toEqual([]);
    for (const name of ['fight', 'onePlace', 'lantern']) expect(runs[name].ticks.at(-1)!.spider.action, name).toBe('fallen');
  });

  it('no foot slides, at every tick of every action', () => {
    for (const [name, r] of Object.entries(runs)) expect(slideFaults(r.world, spiderTicks(r.ticks), limits), name).toEqual([]);
    // Broken: one planted foot of one tick lies twice the limit to a side (a hind foot: a front one may still be on its way down from the strike).
    const { world, ticks } = runs.fight;
    const at = ticks.findIndex((t, i) => i > 0 && t.spider.action === 'standOff' && ticks[i - 1].spider.action === 'standOff');
    const broken = spiderTicks(ticks).map((t, i) => (i !== at ? t : { ...t, spider: { ...t.spider, feet: t.spider.feet.map((f, k) => (k === BACK_LEG ? { ...f, p: [f.p[0] + (2 * limits.footSlideMaxMm) / 1000, f.p[1], f.p[2]] as Vec3 } : f)) } }));
    expect(slideFaults(world, broken, limits).join('\n')).toMatch(new RegExp(`the foot of leg ${BACK_LEG} slides`));
  });

  it('no leg fails to reach its foot, and none goes into the floor, at every tick of every action', () => {
    for (const [name, r] of Object.entries(runs)) {
      expect(reachFaults(r.world, spiderTicks(r.ticks), limits), name).toEqual([]);
      expect(floorFaults(r.world, spiderTicks(r.ticks), limits), name).toEqual([]);
    }
    // Broken: the body of one tick stands a leg's whole length higher over its planted feet; a foot of one tick lies under the floor.
    const { world, ticks } = runs.fight;
    const n = spiderNumbers(world);
    const at = ticks.findIndex((t) => t.spider.action === 'standOff');
    const lifted = spiderTicks(ticks).map((t, i) => (i !== at ? t : { ...t, spider: { ...t.spider, body: { ...t.spider.body, p: [t.spider.body.p[0], t.spider.body.p[1] + n.upperM + n.lowerM, t.spider.body.p[2]] as Vec3 } } }));
    expect(reachFaults(world, lifted, limits).join('\n')).toMatch(/misses its foot by/);
    const sunk = spiderTicks(ticks).map((t, i) => (i !== at ? t : { ...t, spider: { ...t.spider, feet: t.spider.feet.map((f) => ({ ...f, p: [f.p[0], f.p[1] - (2 * limits.throughFloorOrBodyMaxMm) / 1000, f.p[2]] as Vec3 })) } }));
    expect(floorFaults(world, sunk, limits).join('\n')).toMatch(new RegExp(`the tip of leg ${BACK_LEG} is .* mm under the floor`));
  });

  it('no knee goes past its limit, at every tick of every action, and the rig keeps the two limits itself', () => {
    for (const [name, r] of Object.entries(runs)) expect(jointFaults(r.world, spiderTicks(r.ticks), limits), name).toEqual([]);
    // The rig keeps them itself: with the body of one tick a leg's whole length higher over its planted feet, no
    // knee is stretched past its limit to reach them, and the legs miss their feet, in the open.
    const { world, ticks } = runs.fight;
    const n = spiderNumbers(world);
    const at = ticks.findIndex((t) => t.spider.action === 'standOff');
    const lifted = spiderTicks(ticks).map((t, i) => (i !== at ? t : { ...t, spider: { ...t.spider, body: { ...t.spider.body, p: [t.spider.body.p[0], t.spider.body.p[1] + n.upperM + n.lowerM, t.spider.body.p[2]] as Vec3 } } }));
    expect(jointFaults(world, lifted, limits)).toEqual([]);
    expect(reachFaults(world, lifted, limits).join('\n')).toMatch(/misses its foot by/);
    // Broken: a rig that keeps no limit and draws each leg as far to its foot as its two bones go.
    const loose = (slot: SpiderSlot, tick: number, w: World): SpiderPose => {
      const pose = spiderPose(slot, tick, w);
      return { ...pose, legs: pose.legs.map((leg) => ({ ...leg, ...solveLeg(leg.hip, leg.foot, n.upperM, n.lowerM, sub(leg.knee, leg.hip)) })) };
    };
    expect(jointFaults(world, lifted, limits, loose).join('\n')).toMatch(/the knee of leg 0 stands at .* past its limit/);
    // The other limit: a foot asked for close under its hip is missed, the knee no further bent than its least angle.
    const knee = { minDeg: n.kneeMinDeg, maxDeg: n.kneeMaxDeg };
    const angleOf = (hip: Vec3, solved: { knee: Vec3; tip: Vec3 }): number => {
      const upper = sub(hip, solved.knee);
      const lower = sub(solved.tip, solved.knee);
      return (Math.acos(dot(upper, lower) / (len(upper) * len(lower))) * 180) / Math.PI;
    };
    const hip: Vec3 = [0, n.upperM + n.lowerM, 0];
    const near: Vec3 = [0, hip[1] - Math.abs(n.upperM - n.lowerM), 0];
    const kept = solveLeg(hip, near, n.upperM, n.lowerM, [1, 0, 0], knee);
    expect(angleOf(hip, kept)).toBeCloseTo(n.kneeMinDeg, 6);
    expect(kept.missM).toBeGreaterThan(0);
    // Broken: the same foot with no limits is reached, by a knee folded shut.
    const shut = solveLeg(hip, near, n.upperM, n.lowerM, [1, 0, 0]);
    expect(angleOf(hip, shut)).toBeLessThan(n.kneeMinDeg);
    expect(shut.missM).toBeCloseTo(0, 9);
  });

  it('no leg goes into the spider\'s own body, at every tick of every action', () => {
    for (const [name, r] of Object.entries(runs)) expect(bodyFaults(r.world, spiderTicks(r.ticks), limits), name).toEqual([]);
    // Broken: the feet of one tick are asked to the middle of the body.
    const { world, ticks } = runs.fight;
    const at = ticks.findIndex((t) => t.spider.action === 'standOff');
    const tucked = spiderTicks(ticks).map((t, i) => (i !== at ? t : { ...t, spider: { ...t.spider, feet: t.spider.feet.map((f) => ({ ...f, p: spiderPose(t.spider, t.tick, world).p })) } }));
    expect(bodyFaults(world, tucked, limits).join('\n')).toMatch(new RegExp(`the lower leg ${BACK_LEG} is .* mm inside the body`));
  });

  it('the same tick draws the same frame, and the same run played again gives the same frames', () => {
    for (const [name, r] of Object.entries(runs)) {
      const drawn = r.ticks.map((t) => ({ tick: t.state.tick, slot: t.spider }));
      expect(sameFrameFaults((slot: SpiderSlot, tick) => drawing.draw(slot, tick, r.world), drawn, limits.sameFrameDraws), name).toEqual([]);
    }
    const again = run(runs.fight.world, atCutWebs(runs.fight.world, seed), MAX_TICKS, fighter(runs.fight.world, { hits: true, stepsBack: true }));
    expect(again.map((t) => JSON.stringify(drawing.draw(t.spider, t.state.tick, runs.fight.world)))).toEqual(runs.fight.ticks.map((t) => JSON.stringify(drawing.draw(t.spider, t.state.tick, runs.fight.world))));
    // Broken: a drawing that reads something besides the part, the tick and the world.
    let calls = 0;
    const drifting = (slot: SpiderSlot, tick: number) => { calls += 1; return drawing.draw({ ...slot, body: { ...slot.body, yawDeg: slot.body.yawDeg + calls } }, tick, runs.fight.world); };
    expect(sameFrameFaults(drifting, [{ tick: runs.fight.ticks[0].state.tick, slot: runs.fight.ticks[0].spider }], limits.sameFrameDraws).join('\n')).toMatch(/is not the first/);
  });

  it('hands in things that keep the drawing contract, under the ids of its parts.json', () => {
    const units = Object.keys(sources.config.units);
    const parts = new Set<string>();
    for (const r of Object.values(runs)) {
      for (const t of r.ticks) {
        const list = drawing.draw(t.spider, t.state.tick, r.world);
        expect(faultsOf(list, units)).toEqual([]);
        for (const thing of list) if ('part' in thing) parts.add(thing.part);
      }
    }
    expect([...parts]).toEqual([SPIDER_PART]);
    // The drawn part is a row of its parts.json, the built body, under the spider's unit.
    const file = JSON.parse(readFileSync(resolve(ROOT, 'src/creatures', SPIDER, 'parts.json'), 'utf8')) as { unit: string; parts: { id: string; state: string }[] };
    expect(file.unit).toBe(spiderNumbers(runs.fight.world).unit);
    // No row leaves the register (addendum 012, rule 7): the rows of the fangs and the legs stand beside the body's; the drawn
    // part's row reads as built. What the rows of the fangs and the legs claim is held in ./spider-rows.test.ts.
    expect(file.parts.map((row) => row.id).sort()).toEqual([SPIDER_PART, 'spider.fangs', 'spider.legs'].sort());
    expect(file.parts.find((row) => row.id === [...parts][0])?.state).toBe('built');
    // The boxes the fight is measured by are whole as the contract asks of a box, though none is a thing to draw and none carries the
    // flag of a stand-in (./checks.ts, `measuredFaults`), and go by their own three names.
    const grey = boxes(runs.fight.ticks[0].spider, runs.fight.ticks[0].state.tick, runs.fight.world);
    expect(measuredFaults(grey, units)).toEqual([]);
    expect([...new Set(grey.map((thing) => thing.part))].sort()).toEqual(Object.values(SPIDER_BOXES).sort());
    // Broken: a thing of a unit the config does not have.
    const list = drawing.draw(runs.fight.ticks[0].spider, runs.fight.ticks[0].state.tick, runs.fight.world);
    expect(faultsOf([{ ...list[0], unit: `${list[0].unit} of nowhere` }], units).join('\n')).toMatch(/is not a unit of the config/);
  });
});

describe('the spider: its place in the fight (world/layout.json)', () => {
  /** The two places, read here from the layout and the config by a way of the test's own. */
  function places(): { fight: Vec3; walker: Vec3 } {
    const unit = sources.config.creatures[SPIDER] as { unit: string };
    const area = sources.layout.areas.find((a) => a.id === sources.config.units[unit.unit].area)!;
    const body = area.solids.filter((s) => s.moves && s.travel)[0];
    const floorY = (area as unknown as { floor_y: number }).floor_y;
    const fight: Vec3 = [body.centre[0] + body.travel![0], floorY, body.centre[2] + body.travel![2]];
    // The walker's place: the first stop of the path that lies back up the hall from the stop before it, where the walker backs to.
    const stops = area.path.map((p) => p.p as Vec3);
    const back = stops.findIndex((p, i) => i > 0 && distFlat(p, stops[0]) < distFlat(stops[i - 1], stops[0]));
    const walker = stops[back];
    return { fight, walker };
  }

  it('rears with its knees out to the side, and shows its fangs to the walker for as long as it stands reared', () => {
    const eyeM = sources.config.walk.eyeHeightM;
    /** The ticks of a run at which the body rears, each with the place of the walker's eyes. */
    const rearing = (r: Played) => r.ticks.filter((t) => t.spider.action === 'rear').map((t) => ({ tick: t.state.tick, spider: t.spider, eye: [t.state.walker.feet[0], t.state.walker.feet[1] + eyeM, t.state.walker.feet[2]] as Vec3 }));
    for (const [name, r] of Object.entries(runs)) {
      const n = spiderNumbers(r.world);
      /** Of those, the ticks at which it has risen and stands reared. */
      const reared = rearing(r).filter((t) => t.tick - t.spider.since >= n.rearRiseTicks);
      // A walker who steps back at once is struck at before it has risen; one who stands sees it reared to the end of its rear.
      if (name === 'caught') expect(reared.length, name).toBeGreaterThanOrEqual(n.rearTicks - n.rearRiseTicks);
      expect(rearing(r).length, name).toBeGreaterThan(0);
      expect(kneesOutFaults(r.world, rearing(r)), name).toEqual([]);
      expect(fangsShownFaults(r.world, reared), name).toEqual([]);
    }
    const { world } = runs.caught;
    const one = rearing(runs.caught).slice(-1);
    const pose = spiderPose(one[0].spider, one[0].tick, world);
    // Broken: a walker who stands behind it sees no fang.
    const behind = one.map((t) => ({ ...t, eye: [2 * pose.p[0] - t.eye[0], t.eye[1], 2 * pose.p[2] - t.eye[2]] as Vec3 }));
    expect(fangsShownFaults(world, behind).join('\n')).toMatch(/places measured on fang 0 are hidden from the walker's eyes/);
    // Broken: the feet of each side are asked across to the other side of the body.
    const crossed = one.map((t) => ({ ...t, spider: { ...t.spider, feet: t.spider.feet.map((f) => ({ ...f, p: [2 * pose.p[0] - f.p[0], f.p[1], f.p[2]] as Vec3 })) } }));
    expect(kneesOutFaults(world, crossed).join('\n')).toMatch(/the knee of leg \d stands .* m in from its hip, not out to its side/);
  });

  it('is alive in every hold: reared, standing off and cowering, the body shakes and the fangs work, and neither stands still', () => {
    /** The ticks of a run at which a pose is held: the action has come to rest for the body and for the leg that lags most. */
    const holds = (r: Played, action: SpiderAction, restTicks: number) => spiderTicks(r.ticks).filter((t) => t.spider.action === action && t.tick - t.spider.since >= restTicks + Math.max(...spiderNumbers(r.world).legLagTicks));
    const n = spiderNumbers(runs.caught.world);
    const held: [string, SpiderAction, number][] = [['caught', 'rear', n.rearRiseTicks], ['noHit', 'standOff', n.rearRiseTicks], ['lantern', 'flinch', n.strikeOutTicks]];
    for (const [name, action, restTicks] of held) {
      const ticks = holds(runs[name], action, restTicks);
      expect(ticks.length, `${name}: ${action}`).toBeGreaterThan(2);
      expect(holdLifeFaults(runs[name].world, ticks), `${name}: ${action}`).toEqual([]);
    }
    // The shake moves no planted foot: the slide check above runs over the same ticks. Broken: the same run with the shake and the working of the fangs at nothing.
    const config = structuredClone(sources.config);
    const build = (config.creatures as unknown as Record<string, { build: Record<string, unknown> }>)[SPIDER].build;
    for (const key of ['tremorM', 'tremorDegrees', 'fangWorkDegrees']) {
      expect(typeof build[key], key).toBe('number');
      build[key] = 0;
    }
    const world = hallWorld(true, { ...sources, config });
    const still: Played = { world, ticks: run(world, atCutWebs(world, seed), MAX_TICKS, fighter(world, { hits: false, stepsBack: false })) };
    const faults = holdLifeFaults(world, holds(still, 'rear', n.rearRiseTicks)).join('\n');
    expect(faults).toMatch(/the body holds stock-still/);
    expect(faults).toMatch(/fang 0 holds stock-still/);
    expect(faults).toMatch(/the two fangs turn as one/);
  });

  it('plants its feet again in every hold: reared, standing off and cowering, a foot on the floor lifts and is set down at its place, one at a time', () => {
    const n = spiderNumbers(runs.caught.world);
    const of = (r: Played, action: SpiderAction) => spiderTicks(r.ticks).filter((t) => t.spider.action === action);
    for (const [name, r] of Object.entries(runs)) expect(plantAgainFaults(r.world, spiderTicks(r.ticks)).faults, name).toEqual([]);
    // In each of the three holds, where it runs its length: a rear that nobody ends has room for more than one.
    const held: [string, SpiderAction][] = [['caught', 'rear'], ['noHit', 'standOff'], ['lantern', 'flinch']];
    for (const [name, action] of held) expect(plantAgainFaults(runs[name].world, of(runs[name], action)).plants, `${name}: ${action}`).toBeGreaterThan(0);
    const { world } = runs.caught;
    const reared = of(runs.caught, 'rear');
    expect(plantAgainFaults(world, reared).plants).toBeGreaterThan(reared.filter((t) => t.tick === t.spider.since).length);
    // No hold is made longer by it: a stand-off ends when its time is up, with every foot down.
    for (const r of Object.values(runs)) {
      r.ticks.forEach((t, i) => {
        if (i > 0 && t.spider.action === 'rear' && r.ticks[i - 1].spider.action === 'standOff') expect(t.state.tick - r.ticks[i - 1].spider.since).toBe(n.standOffTicks);
      });
    }
    // Broken: the same rears with every foot left where it stands.
    const rooted = reared.map((t) => ({ ...t, spider: { ...t.spider, feet: t.spider.feet.map((f) => ({ p: f.p, from: f.p, to: f.p, began: -1 })) } }));
    expect(plantAgainFaults(world, rooted).faults.join('\n')).toMatch(/\(rear\): no foot leaves the floor and plants again in the hold/);
    // Broken: a foot that is set down beside its place; and two that lift together.
    const beside = reared.map((t) => ({ ...t, spider: { ...t.spider, feet: t.spider.feet.map((f) => ({ ...f, to: [f.to[0] + n.stepTriggerM, f.to[1], f.to[2]] as Vec3 })) } }));
    expect(plantAgainFaults(world, beside).faults.join('\n')).toMatch(/the foot of leg \d is set down \d+\.\d+ m from its place under the body/);
    const together = reared.map((t) => {
      const lifts = t.spider.feet.findIndex((f) => f.began === t.tick);
      const other = lifts === PAIRS - 1 ? SIDES * PAIRS - 1 : PAIRS - 1;
      return lifts < 0 ? t : { ...t, spider: { ...t.spider, feet: t.spider.feet.map((f, leg) => (leg === other ? { ...f, began: t.tick } : f)) } };
    });
    expect(plantAgainFaults(world, together).faults.join('\n')).toMatch(/the foot of leg \d lifts while another is in the air/);
  });

  it('buckles on a hit: every knee gives against a rigid shove, each leg in its own time, and all have caught themselves as the hurt ends', () => {
    for (const name of ['fight', 'onePlace', 'lantern']) {
      const r = runs[name];
      const got = buckleFaults(r.world, spiderTicks(r.ticks));
      expect(got.hurts, name).toBeGreaterThan(0);
      expect(got.faults, name).toEqual([]);
    }
    // The checks of the method hold through it: no slide, no miss, no knee past its limit, nothing through the floor or the body (the tests above run over the same ticks).
    const { world, ticks } = runs.fight;
    // Broken: the rigid shove, no leg buckled.
    const rigid = buckleFaults(world, spiderTicks(ticks), (slot, tick, w) => spiderPose(slot, tick, w, () => 0)).faults.join('\n');
    expect(rigid).toMatch(/the knee of leg 0 does not sink against its hip, the leg does not buckle/);
    // Broken: every leg gives with the first; and legs that are still down as the hurt ends.
    const asOne = buckleFaults(world, spiderTicks(ticks), (slot, tick, w) => spiderPose(slot, tick, w, (s, at, _leg, numbers) => buckle01(s, at, 0, numbers))).faults.join('\n');
    expect(asOne).toMatch(/legs 0 and \d start to give at one tick/);
    const late = buckleFaults(world, spiderTicks(ticks), (slot, tick, w) => spiderPose(slot, tick, w, (s, at, leg, numbers) => buckle01(s, at - numbers.hurtTicks / SIDES, leg, numbers))).faults.join('\n');
    expect(late).toMatch(/a leg is still buckled at the tick the hurt ends/);
  });

  it('stumbles on a hit: one foot steps back as the body is thrown and stands at its place again as the hurt ends', () => {
    for (const name of ['fight', 'onePlace', 'lantern']) {
      const r = runs[name];
      const got = stumbleFaults(r.world, spiderTicks(r.ticks));
      expect(got.hurts, name).toBeGreaterThan(0);
      expect(got.faults, name).toEqual([]);
      expect(got.backMm, name).toBeGreaterThan(0);
    }
    const { world, ticks } = runs.fight;
    const n = spiderNumbers(world);
    // The hurt is no longer for it, and the rear that follows begins as the hurt's time is up.
    ticks.forEach((t, i) => {
      if (i > 0 && t.spider.action === 'rear' && ticks[i - 1].spider.action === 'hurt') expect(t.state.tick - ticks[i - 1].spider.since).toBe(n.hurtTicks);
    });
    const all = spiderTicks(ticks);
    const inHurt = (change: (t: (typeof all)[number]) => SpiderSlot['feet']) => all.map((t) => (t.spider.action === 'hurt' ? { ...t, spider: { ...t.spider, feet: change(t) } } : t));
    // Broken: the same fight with every foot rooted through each hurt.
    const rooted = inHurt((t) => t.spider.feet.map((f) => ({ p: f.p, from: f.p, to: f.p, began: -1 })));
    expect(stumbleFaults(world, rooted).faults.join('\n')).toMatch(/no foot leaves the floor as the body is thrown, the spider does not stumble/);
    // Broken: the foot steps toward the hit; and a second foot leaves the floor with it.
    const toward = inHurt((t) => t.spider.feet.map((f) => ({ ...f, to: sub([f.from[0] + f.from[0], f.from[1] + f.from[1], f.from[2] + f.from[2]], f.to) })));
    expect(stumbleFaults(world, toward).faults.join('\n')).toMatch(/the foot of leg \d steps -\d+ mm back, not the way the body is thrown/);
    const together = inHurt((t) => {
      const lifts = t.spider.feet.findIndex((f) => f.began === t.tick);
      const other = lifts === BACK_LEG ? SIDES * PAIRS - 1 : BACK_LEG;
      return lifts < 0 ? t.spider.feet : t.spider.feet.map((f, leg) => (leg === other ? { ...f, began: t.tick } : f));
    });
    expect(stumbleFaults(world, together).faults.join('\n')).toMatch(/two feet begin a step at one tick/);
    // Broken: the foot is left where it stumbled to.
    const left = all.map((t) => (t.spider.action === 'hurt' ? t : { ...t, spider: { ...t.spider, feet: t.spider.feet.map((f) => ({ ...f, p: [f.p[0] + n.hurtBackM, f.p[1], f.p[2]] as Vec3 })) } }));
    expect(stumbleFaults(world, left).faults.join('\n')).toMatch(/the foot of leg \d does not stand at its place under the body as the hurt ends \(\d+\.\d+ m from it\)/);
  });

  it('breaks the mirror and the unison: in every change of pose no leg starts, and in the landing no foot touches, with the leg across from it or the one beside it', () => {
    for (const [name, r] of Object.entries(runs)) {
      expect(unisonFaults(r.world, spiderTicks(r.ticks)), name).toEqual([]);
      expect(touchFaults(r.world, spiderTicks(r.ticks)), name).toEqual([]);
    }
    // The config's own lags: no leg of the left side starts with the leg across from it.
    const n = spiderNumbers(runs.fight.world);
    expect(new Set(n.legLagTicks.slice(0, PAIRS).map((lag, k) => lag - n.legLagTicks[k + PAIRS])).has(0)).toBe(false);
    // Broken: the same fight with no leg behind the body.
    const config = structuredClone(sources.config);
    const build = (config.creatures as unknown as Record<string, { build: Record<string, unknown> }>)[SPIDER].build;
    expect(Array.isArray(build.legLagSeconds)).toBe(true);
    build.legLagSeconds = (build.legLagSeconds as number[]).map(() => 0);
    const world = hallWorld(true, { ...sources, config });
    const together = spiderTicks(run(world, atCutWebs(world, seed), MAX_TICKS, fighter(world, { hits: true, stepsBack: true })));
    const faults = unisonFaults(world, together).join('\n');
    expect(touchFaults(world, together).join('\n')).toMatch(new RegExp(`the feet of legs 0 and ${PAIRS} touch the floor together`));
    for (const action of ['drop', 'rear', 'strike', 'fall']) {
      expect(faults).toMatch(new RegExp(`\\(${action}\\): legs 0 and ${PAIRS} start together, as a mirror`));
      expect(faults).toMatch(new RegExp(`\\(${action}\\): legs 0 and 1 start together, in unison`));
    }
  });

  it('follows through: in a rear that runs its length each raised leg swings past its place after the body has risen, and comes back to rest', () => {
    const { world, ticks } = runs.caught;
    const whole = followFaults(world, spiderTicks(ticks));
    expect(whole.rears).toBeGreaterThan(0);
    expect(whole.faults).toEqual([]);
    // Broken: the same run with no swing past.
    const config = structuredClone(sources.config);
    const build = (config.creatures as unknown as Record<string, { build: Record<string, unknown> }>)[SPIDER].build;
    expect(build.followOver01).toBeGreaterThan(0);
    build.followOver01 = 0;
    const plain = hallWorld(true, { ...sources, config });
    const none = followFaults(plain, spiderTicks(run(plain, atCutWebs(plain, seed), MAX_TICKS, fighter(plain, { hits: false, stepsBack: false }))));
    expect(none.rears).toBe(whole.rears);
    expect(none.faults.join('\n')).toMatch(/leg 0 never swings past its place/);
  });

  it('the abdomen follows through: it lies behind the body in the rise of a rear, swings past and comes to rest, is left behind by the knock of a hit, never jumps and never goes into the floor', () => {
    const limits = limitsOf();
    // A rear that runs its length (the walker never steps back), and the fight with its hits.
    const caught = abdomenFaults(runs.caught.world, spiderTicks(runs.caught.ticks));
    expect(caught.rears).toBeGreaterThan(0);
    expect(caught.faults).toEqual([]);
    const fight = abdomenFaults(runs.fight.world, spiderTicks(runs.fight.ticks));
    expect(fight.hurts).toBeGreaterThan(0);
    expect(fight.faults).toEqual([]);
    // Broken: the same runs with an abdomen that neither lags nor swings past: its own two numbers at nothing, the
    // legs' as they are. (A rig whose abdomen went by the legs' lag and swing would follow through here all the same.)
    const config = structuredClone(sources.config);
    const build = (config.creatures as unknown as Record<string, { build: Record<string, unknown> }>)[SPIDER].build;
    expect(build.abdomenLagSeconds).toBeGreaterThan(0);
    expect(build.abdomenOver01).toBeGreaterThan(0);
    build.abdomenLagSeconds = 0;
    build.abdomenOver01 = 0;
    const stiff = hallWorld(true, { ...sources, config });
    const stiffCaught = abdomenFaults(stiff, spiderTicks(run(stiff, atCutWebs(stiff, seed), MAX_TICKS, fighter(stiff, { hits: false, stepsBack: false }))));
    expect(stiffCaught.rears).toBe(caught.rears);
    expect(stiffCaught.faults.join('\n')).toMatch(/the abdomen never lies behind the body as it rises/);
    expect(stiffCaught.faults.join('\n')).toMatch(/the abdomen never swings past the body's line after the rise/);
    const stiffFight = abdomenFaults(stiff, spiderTicks(run(stiff, atCutWebs(stiff, seed), MAX_TICKS, fighter(stiff, { hits: true, stepsBack: true }))));
    expect(stiffFight.hurts).toBe(fight.hurts);
    expect(stiffFight.faults.join('\n')).toMatch(/the abdomen is never left behind by the knock/);
    // It goes by its own two numbers and by no leg's: with no leg lagging and none swinging past, it follows through as before.
    const legsConfig = structuredClone(sources.config);
    const legsBuild = (legsConfig.creatures as unknown as Record<string, { build: Record<string, unknown> }>)[SPIDER].build;
    legsBuild.followOver01 = 0;
    legsBuild.legLagSeconds = (legsBuild.legLagSeconds as number[]).map(() => 0);
    const stiffLegs = hallWorld(true, { ...sources, config: legsConfig });
    const stiffLegsCaught = abdomenFaults(stiffLegs, spiderTicks(run(stiffLegs, atCutWebs(stiffLegs, seed), MAX_TICKS, fighter(stiffLegs, { hits: false, stepsBack: false }))));
    expect(stiffLegsCaught.rears).toBe(caught.rears);
    expect(stiffLegsCaught.faults).toEqual([]);
    const stiffLegsFight = abdomenFaults(stiffLegs, spiderTicks(run(stiffLegs, atCutWebs(stiffLegs, seed), MAX_TICKS, fighter(stiffLegs, { hits: true, stepsBack: true }))));
    expect(stiffLegsFight.hurts).toBe(fight.hurts);
    expect(stiffLegsFight.faults).toEqual([]);
    // Broken: the same fight with each action started from an abdomen at rest, whatever the last one left.
    const forgets = spiderTicks(runs.fight.ticks).map((t) => ({ ...t, spider: { ...t.spider, from: { ...t.spider.from, abdomenDeg: 0 } } }));
    expect(abdomenFaults(runs.fight.world, forgets).faults.join('\n')).toMatch(/\(rear\): the abdomen starts at 0\.000 degrees, and the hurt left it at/);
    // The floor stops it: as it stands it is never under the floor. Broken: turned as far as its carry asks, it is.
    expect(abdomenUnderMm(runs.fight.world, spiderTicks(runs.fight.ticks), false)).toBeLessThanOrEqual(limits.throughFloorOrBodyMaxMm);
    expect(abdomenUnderMm(runs.fight.world, spiderTicks(runs.fight.ticks), true)).toBeGreaterThan(limits.throughFloorOrBodyMaxMm);
    // And only the floor holds it back: where it stands short of what is asked, its end lies on the floor. Broken: an abdomen put to rest wherever it is asked to turn.
    expect(abdomenHeldFaults(runs.fight.world, spiderTicks(runs.fight.ticks), limits)).toEqual([]);
    expect(abdomenHeldFaults(runs.fight.world, spiderTicks(runs.fight.ticks), limits, () => 0).join('\n')).toMatch(/the abdomen stands at 0\.00 degrees of the -?\d+\.\d+ its carry asks, and its end is \d+\.\d mm over the floor/);
  });

  it('comes up the hall to its place, the layout\'s distance from the walker\'s place there, and stays', () => {
    const { fight, walker } = places();
    const n = spiderNumbers(runs.fight.world);
    expect(distFlat(n.fight, fight)).toBeCloseTo(0, 9);
    expect(distFlat(n.walkerFight, walker)).toBeCloseTo(0, 9);
    expect(n.fightGapM).toBeCloseTo(distFlat(fight, walker), 9);
    expect(n.fightGapM).toBeGreaterThan(0);
    for (const name of ['fight', 'onePlace', 'lantern', 'noHit']) {
      const r = runs[name];
      const from = r.ticks.findIndex((t) => t.spider.action === 'rear');
      expect(from, name).toBeGreaterThan(0);
      // From its first rear on, the place its feet stand round is the place of the fight, to the end of the run.
      for (const t of r.ticks.slice(from)) expect(distFlat(t.spider.body.p, fight), `${name}, tick ${t.state.tick}`).toBeLessThan(1e-6);
      // And on its way it never goes past it: it comes no farther up the hall than its travel.
      for (const t of r.ticks) expect(t.spider.cameM, `${name}, tick ${t.state.tick}`).toBeLessThanOrEqual(n.travelM + 1e-9);
    }
  });

  it('never comes onto the walker: not in the drop, not on its way, not in a strike', () => {
    for (const [name, r] of Object.entries(runs)) expect(ontoWalkerFaults(r.world, withFeet(r.ticks)), name).toEqual([]);
    // Broken: the walker of one tick stands where the spider's body is.
    const { world, ticks } = runs.fight;
    const at = ticks.findIndex((t) => t.spider.action === 'strike');
    const broken = withFeet(ticks).map((t, i) => (i !== at ? t : { ...t, feet: spiderPose(t.spider, t.tick, world).p }));
    expect(ontoWalkerFaults(world, broken).join('\n')).toMatch(/the spider's body is 0\.000 m from the walker/);
  });

  it('stops short of its place, the fight\'s distance from a walker who stands short of his own, and rears at him from there', () => {
    const world = hallWorld(true);
    const n = spiderNumbers(world);
    const ticks = run(world, atCutWebs(world, seed), MAX_TICKS, fighter(world, { hits: false, stepsBack: false, stopsShort: true }));
    const rears = ticks.filter((t, i) => t.spider.action === 'rear' && ticks[i - 1].spider.action !== 'rear');
    expect(rears.length).toBeGreaterThan(0);
    /** The rears that begin nearer to the walker than the fight's distance. */
    const tooNear = (list: readonly Tick[]): Tick[] => list.filter((t) => distFlat(t.spider.body.p, t.state.walker.feet) < n.fightGapM - 1e-9);
    expect(tooNear(rears)).toEqual([]);
    // He stands short of his place, so it stands short of its own, and no nearer to him than at its place it would be to his.
    expect(distFlat(rears[0].state.walker.feet, n.walkerFight)).toBeGreaterThan(0);
    expect(rears[0].spider.cameM).toBeLessThan(n.travelM);
    expect(distFlat(rears[0].spider.body.p, rears[0].state.walker.feet)).toBeCloseTo(n.fightGapM, 9);
    expect(ontoWalkerFaults(world, withFeet(ticks))).toEqual([]);
    expect(slideFaults(world, spiderTicks(ticks), limits)).toEqual([]);
    // Broken: a spider that goes to its place whoever stands before it.
    expect(tooNear(rears.map((t) => ({ ...t, spider: { ...t.spider, body: { ...t.spider.body, p: n.fight } } }))).length).toBe(rears.length);
  });
});

describe('the spider: every line of its `does` is played, each started by the table', () => {
  it('has one action for each line of `does`, found by the line\'s first words', () => {
    const world = runs.fight.world;
    const lines = creatureOf(world, SPIDER).does;
    const found = Object.values(SPIDER_DOES).map((starts) => lines.filter((line) => line.startsWith(starts)));
    expect(found.map((f) => f.length)).toEqual(Object.values(SPIDER_DOES).map(() => 1));
    expect(found.flat().sort()).toEqual([...lines].sort());
    for (const [key, action] of Object.entries(ACTION_OF)) {
      const played = Object.values(runs).some((r) => begins(r.ticks, action).length > 0);
      expect(played, `"${SPIDER_DOES[key as keyof typeof SPIDER_DOES]}" is played`).toBe(true);
    }
    // Broken: first words that no line of `does` starts with.
    expect(() => beatOf(world, SPIDER, `${SPIDER_DOES.drops} not`)).toThrow(/has 0 lines in its `does`/);
  });

  it('stays up in the webs for as long as the table has not come to the cut webs: it has no clock of its own', () => {
    const world = runs.fight.world;
    const n = spiderNumbers(world);
    let state = makeState(world, seed, n.unit);
    expect(state.walker.table.at).not.toBe(n.states.webs);
    for (let i = 0; i < MAX_TICKS; i += 1) state = stepState(world, state, stillInputs(world)).state;
    expect(slotOf<SpiderSlot>(state, SPIDER).action).toBe('webs');
  });

  it('drops only when the webs are cut into and the walker stands the fight\'s distance or more from where it lands; until then it waits in the webs, a stand-off\'s length at the most (addendum 008, rule 10; the deputy\'s notes n3787 and n3808)', () => {
    const world = runs.fight.world;
    const n = spiderNumbers(world);
    const drop = beatOf(world, SPIDER, SPIDER_DOES.drops);
    const [strain, lands] = [(drop.cues ?? []).slice(0, -1), (drop.cues ?? []).slice(-1)];
    expect(strain.length).toBeGreaterThan(0);
    expect(lands.length).toBe(1);
    const cuesOf = (ticks: readonly Tick[], ids: readonly string[]) => ticks.flatMap((t) => t.events.flatMap((e) => (e.kind === 'cue' && ids.includes(e.cue) ? [{ tick: t.state.tick, cue: e.cue }] : [])));
    // The fight's distance is the layout's: between the spider's place in the fight and the walker's there (both held to world/layout.json in the test of its place).
    expect(n.fightGapM).toBeCloseTo(distFlat(n.fight, n.walkerFight), 9);
    // A walker who stands still at the cut webs stands nearer than that to where it lands: it waits, a stand-off's length
    // from the tick the drop falls due (the wait's end is the deputy's n3787, point 1, and n3808, point 1, of Dec 10, 2026;
    // before them this case held it in the webs for MAX_TICKS, with no end; ./spider-person.test.ts has what comes after).
    const stays = run(world, atCutWebs(world, seed), spiderDropTicks(world) + n.standOffTicks - 1, () => ({}));
    expect(distFlat(stays[0].state.walker.feet as Vec3, n.landed)).toBeLessThan(n.fightGapM);
    expect(stays.every((t) => t.spider.action === 'webs')).toBe(true);
    const due = spiderDropTicks(world);
    expect(stays.map((t) => t.spider.waits === true)).toEqual(stays.map((t) => t.state.tick >= due));
    // The webs strain once, as the drop falls due, and nothing lands.
    expect(cuesOf(stays, strain)).toEqual(strain.map((cue) => ({ tick: due, cue })));
    expect(cuesOf(stays, lands)).toEqual([]);
    // One tick on the wait has run its length: it drops, with him clear of where its body comes down.
    expect(distFlat(stays[0].state.walker.feet as Vec3, n.landed)).toBeGreaterThanOrEqual(n.clearM);
    expect(run(world, stays.at(-1)!.state, 1, () => ({}))[0].spider.action).toBe('drop');
    // When he backs away within the wait it drops: at the first tick he stands that far off, and the landing's cue goes off as it lands.
    const backs = run(world, stays.find((t) => t.state.tick === due)!.state, MAX_TICKS, (_state, spider) => (spider.action === 'come' ? null : { forward: -1 }));
    const dropped = backs.find((t) => t.spider.action === 'drop')!;
    const off = (t: Tick) => distFlat(t.state.walker.feet as Vec3, n.landed);
    expect(off(dropped)).toBeGreaterThanOrEqual(n.fightGapM);
    expect(off(backs[backs.indexOf(dropped) - 1])).toBeLessThan(n.fightGapM);
    expect(dropped.spider.waits).toBeUndefined();
    expect(cuesOf(backs, strain)).toEqual([]);
    const landed = backs.find((t) => t.spider.action === 'land')!;
    expect(cuesOf(backs, lands)).toEqual(lands.map((cue) => ({ tick: landed.state.tick, cue })));
    expect(landed.state.tick - dropped.state.tick).toBe(n.dropTicks);
    // In every run of these tests it starts its drop with the walker that far off. Broken: the same ticks read with the walker a step nearer.
    for (const played of [runs.fight, runs.caught, { world, ticks: backs }]) expect(dropFaults(played.world, withFeet(played.ticks))).toEqual([]);
    const nearer = withFeet(backs).map((t) => ({ ...t, feet: [t.feet[0], t.feet[1], t.feet[2] + (n.landed[2] - t.feet[2]) / 2] as Vec3 }));
    expect(dropFaults(world, nearer).join('\n')).toMatch(/the spider starts its drop with the walker \d+\.\d+ m from where it lands, nearer than the fight's \d+\.\d+ m/);
  });

  it('drops a beat after the walker stands at the cut webs, and again that long after a set-back (spiderDropTicks)', () => {
    const { world, ticks } = runs.caught;
    const wait = spiderDropTicks(world);
    const drops = begins(ticks, 'drop');
    const backs = ticks.filter((t) => t.events.some((e) => e.kind === 'setBack')).map((t) => t.state.tick);
    expect(backs.length).toBeGreaterThan(0);
    expect(drops.slice(0, backs.length + 1)).toEqual([wait, ...backs.map((t) => t + wait)]);
    // The set-back is the table's own row, asked for by the strike, and the spider is up in the webs again at that tick.
    const n = spiderNumbers(world);
    for (const t of ticks) for (const e of t.events) if (e.kind === 'setBack') { expect(e.by).toBe(n.setBackWhat); expect(t.spider.action).toBe('webs'); }
    // A walker who steps back is not caught.
    expect(runs.fight.ticks.flatMap((t) => t.events).filter((e) => e.kind === 'setBack')).toEqual([]);
  });

  it('waits for a walker who keeps his push through the stand of a set-back: it drops when he has stood his stand and backed the fight\'s distance off, 201 ticks after the set-back and not 90', () => {
    const { world, ticks } = runs.holdsOn;
    const n = spiderNumbers(world);
    const wait = spiderDropTicks(world);
    const hz = sources.config.clock.tickHz;
    const stand = Math.round(sources.config.danger.flashSeconds * hz) + Math.round(sources.config.walk.build.setBackStandSeconds * hz);
    const backs = ticks.filter((t) => t.events.some((e) => e.kind === 'setBack')).map((t) => t.state.tick);
    expect(begins(ticks, 'drop').slice(0, 3)).toEqual([90, 787, 1484]);
    expect(backs.slice(0, 2)).toEqual([586, 1283]);
    const at = (tick: number) => ticks.find((t) => t.state.tick === tick)!;
    const off = (t: Tick) => distFlat(t.state.walker.feet as Vec3, n.landed);
    for (const back of backs.slice(0, 2)) {
      // He holds his push back from the tick after the set-back on, and stands on the point for the whole stand all the same.
      const stood = ticks.filter((t) => t.state.tick > back && t.state.tick <= back + stand);
      expect(stood.every((t) => t.inputs.move.forward === -1)).toBe(true);
      expect(stood.every((t) => off(t) === off(at(back)))).toBe(true);
      // The drop was due a beat after his return and waited for him, in plain sight: it starts in the first tick he stands the fight's distance off.
      const dropped = at(back + 201);
      expect(dropped.spider.action).toBe('drop');
      expect(201).toBeGreaterThan(wait);
      expect(off(dropped)).toBeGreaterThanOrEqual(n.fightGapM);
      expect(off(at(back + 200))).toBeLessThan(n.fightGapM);
      expect(at(back + wait).spider.waits).toBe(true);
    }
  });

  it('rears only at its place and in the states of the fight; strikes on the table\'s step back, or when its rear has run out', () => {
    const { world, ticks } = runs.fight;
    const n = spiderNumbers(world);
    const fightStates = [n.states.rears, n.states.opening];
    for (const r of Object.values(runs)) {
      for (const t of r.ticks) {
        if (t.spider.action !== 'rear' && t.spider.action !== 'strike') continue;
        expect(distFlat(t.spider.body.p, n.fight)).toBeLessThan(1e-6);
      }
      for (const tick of begins(r.ticks, 'rear')) expect(fightStates).toContain(r.ticks.find((t) => t.state.tick === tick - 1)!.state.walker.table.at);
    }
    // The step back: the strike begins with it, or as soon as the body has risen.
    const stepBack = ticks.find((t) => t.events.some((e) => e.kind === 'table' && e.event.kind === 'moved' && e.event.from === n.states.rears && e.event.to === n.states.opening))!.state.tick;
    const rear = begins(ticks, 'rear')[0];
    expect(begins(ticks, 'strike')[0]).toBe(Math.max(stepBack, rear + n.rearRiseTicks));
    // No step back: the strike comes when the rear has run its length, and gets the walker.
    expect(begins(runs.caught.ticks, 'strike')[0]).toBe(begins(runs.caught.ticks, 'rear')[0] + n.rearTicks);
  });

  it('stands off for the length the table gives the beat, then rears again by itself', () => {
    const { world, ticks } = runs.noHit;
    const beat = beatOf(world, SPIDER, SPIDER_DOES.standsOff);
    const length = beatTicks(world, SPIDER, beat.does);
    expect(length).not.toBeNull();
    const off = begins(ticks, 'standOff');
    const rears = begins(ticks, 'rear');
    expect(off.length).toBeGreaterThan(1);
    expect(rears.find((t) => t > off[0])).toBe(off[0] + (length as number));
  });

  it('sets off the cues of the stand-off itself, once, at the tick each stand-off begins, however it began: the walker\'s step back brings none, with the rear, midway in a strike or after its end', () => {
    const world = runs.fight.world;
    const n = spiderNumbers(world);
    const cues = beatOf(world, SPIDER, SPIDER_DOES.standsOff).cues ?? [];
    expect(cues.length).toBeGreaterThan(0);
    const withAll = (ticks: readonly Tick[]) => ticks.map((t) => ({ tick: t.state.tick, spider: t.spider, events: t.events }));
    const faults = (ticks: readonly Tick[]): string[] => standOffCueFaults(withAll(ticks), cues, SPIDER);
    /** The cues of the stand-off at a tick, each with its sender. */
    const heard = (t: Tick): string[] => t.events.flatMap((e) => (e.kind === 'cue' && cues.includes(e.cue) ? [`${e.cue} from ${e.from}`] : []));
    const own = cues.map((id) => `${id} from ${SPIDER}`);
    const stepsBack = (t: Tick): boolean => t.events.some((e) => e.kind === 'table' && e.event.kind === 'moved' && e.event.from === n.states.rears && e.event.to === n.states.opening);
    // In every run of these tests: once for each stand-off, at its first tick, from the spider, and from no other sender at any tick.
    for (const [name, r] of Object.entries(runs)) expect(faults(r.ticks), name).toEqual([]);
    for (const name of ['fight', 'onePlace', 'lantern', 'noHit']) expect(begins(runs[name].ticks, 'standOff').length, name).toBeGreaterThan(1);
    // The step back that comes with the rear (the table carries the strike): it brings none; they come as the strike ends.
    const carried = runs.fight.ticks.findIndex((t, i) => stepsBack(t) && i > 0 && runs.fight.ticks[i - 1].spider.action === 'rear');
    expect(carried).toBeGreaterThan(0);
    expect(heard(runs.fight.ticks[carried])).toEqual([]);
    const carriedOff = runs.fight.ticks.findIndex((t, i) => i > carried && t.spider.action === 'standOff');
    expect(heard(runs.fight.ticks[carriedOff])).toEqual(own);
    // A walker who stands through the rear and backs off only as it runs out, `lead` ticks before its end: the strike
    // begins by itself, and the table's step back comes while it lasts. The run ends with the stand-off.
    const base = fighter(world, { hits: false, stepsBack: false });
    const late = (lead: number, from: WorldState = atCutWebs(world, seed)): Tick[] => {
      let stoodOff = false;
      return run(world, from, MAX_TICKS, (state, spider) => {
        if (spider.action === 'standOff') stoodOff = true;
        else if (stoodOff) return null;
        const drive = base(state, spider);
        if (drive === null) return null;
        const runsOut = spider.action === 'rear' && state.tick - spider.since >= n.rearTicks - lead;
        return state.walker.table.at === n.states.rears && (runsOut || spider.action === 'strike') ? { ...drive, forward: -1 } : drive;
      });
    };
    // The first lead with which his step back falls into the strike, after its first tick, and the strike does not get him.
    let found: { lead: number; ticks: Tick[]; joined: number } | undefined;
    for (let lead = 0; lead <= n.rearTicks && found === undefined; lead += 1) {
      const ticks = late(lead);
      const joined = ticks.findIndex((t, i) => stepsBack(t) && t.spider.action === 'strike' && i > 0 && ticks[i - 1].spider.action === 'strike');
      if (joined >= 0 && !ticks.some((t) => t.events.some((e) => e.kind === 'setBack'))) found = { lead, ticks, joined };
    }
    expect(found).toBeDefined();
    const { lead, ticks, joined } = found!;
    // The strike began by itself, with no step back: it is one that gets a walker in its reach.
    const strike = ticks.findIndex((t, i) => t.spider.action === 'strike' && ticks[i - 1].spider.action === 'rear');
    expect(strike).toBeLessThan(joined);
    expect(ticks[strike].spider.catches).toBe(true);
    expect(ticks[strike].state.walker.table.at).toBe(n.states.rears);
    // The step back joins midway and brings none; the spider sets them off as the strike ends, where the stand-off begins.
    expect(heard(ticks[joined])).toEqual([]);
    const off = ticks.findIndex((t) => t.spider.action === 'standOff');
    expect(off).toBe(strike + n.strikeTicks);
    expect(heard(ticks[off])).toEqual(own);
    expect(ticks.flatMap(heard)).toEqual(own);
    expect(faults(ticks)).toEqual([]);
    // A step back after the strike's end, while the spider stands off: he backs off for `k` ticks as the rear runs
    // out, far enough to be out of the strike's reach and not so far that the table takes his step back; he stands
    // while the strike lasts and backs off again once the spider stands off. The longest such `k`.
    const held = (k: number): Tick[] => {
      let backedFor = 0;
      let stoodOff = false;
      return run(world, atCutWebs(world, seed), MAX_TICKS, (state, spider) => {
        const drive = base(state, spider);
        if (drive === null) return null;
        if (stoodOff && (spider.action !== 'standOff' || state.walker.table.at !== n.states.rears)) return null;
        if (state.walker.table.at !== n.states.rears) return drive;
        if (spider.action === 'standOff') {
          stoodOff = true;
          return { ...drive, forward: -1 };
        }
        const runsOut = spider.action === 'rear' && state.tick - spider.since >= n.rearTicks - lead;
        if (!(runsOut || spider.action === 'strike') || backedFor >= k) return drive;
        backedFor += 1;
        return { ...drive, forward: -1 };
      });
    };
    let after: { ticks: Tick[]; stepped: number } | undefined;
    for (let k = joined - strike + lead; k >= 1 && after === undefined; k -= 1) {
      const list = held(k);
      const stepped = list.findIndex((t, i) => stepsBack(t) && i > 0 && list[i - 1].spider.action === 'standOff');
      if (stepped >= 0 && !list.some((t) => t.events.some((e) => e.kind === 'setBack'))) after = { ticks: list, stepped };
    }
    expect(after).toBeDefined();
    const offAfter = after!.ticks.findIndex((t) => t.spider.action === 'standOff');
    expect(offAfter).toBeLessThan(after!.stepped);
    expect(after!.ticks[offAfter].state.walker.table.at).toBe(n.states.rears);
    expect(heard(after!.ticks[offAfter])).toEqual(own);
    expect(after!.ticks[after!.stepped].spider.action).toBe('standOff');
    expect(heard(after!.ticks[after!.stepped])).toEqual([]);
    expect(after!.ticks.flatMap(heard)).toEqual(own);
    expect(faults(after!.ticks)).toEqual([]);
    // Broken: the table's row sets them off with the step back, as in the days before: a second sender, after the strike's end and midway in it.
    const rowToo = (list: readonly Tick[], at: number): Tick[] => list.map((t, i) => (i === at ? { ...t, events: [...t.events, ...cues.map((id) => ({ kind: 'cue' as const, cue: id, from: `${SPIDER}/row` }))] } : t));
    expect(faults(rowToo(after!.ticks, after!.stepped)).join('\n')).toMatch(new RegExp(`is set off by ${SPIDER}/row, and its one sender is ${SPIDER}`));
    expect(faults(rowToo(ticks, joined)).join('\n')).toMatch(new RegExp(`is set off by ${SPIDER}/row, and its one sender is ${SPIDER}`));
    // Broken: the spider sets them off with the step back too, where no stand-off begins.
    const twice = ticks.map((t, i) => (i === joined ? { ...t, events: [...t.events, ...cues.map((id) => ({ kind: 'cue' as const, cue: id, from: SPIDER }))] } : t));
    expect(faults(twice).join('\n')).toMatch(new RegExp(`is set off by ${SPIDER}, and no stand-off begins there`));
    // Broken: a stand-off whose cues are taken away, and one whose cues come twice at its first tick.
    const mute = ticks.map((t) => ({ ...t, events: t.events.filter((e) => e.kind !== 'cue') }));
    expect(faults(mute).join('\n')).toMatch(new RegExp(`is set off 0 times by ${SPIDER}, and once is asked`));
    const doubled = ticks.map((t, i) => (i === off ? { ...t, events: [...t.events, ...t.events.filter((e) => e.kind === 'cue' && cues.includes(e.cue))] } : t));
    expect(faults(doubled).join('\n')).toMatch(new RegExp(`is set off 2 times by ${SPIDER}, and once is asked`));
  });

  it('sets off the cues of its beats: each of them in the runs, and none twice in one tick', () => {
    const world = runs.fight.world;
    const cues = [...new Set(beatsOf(world, SPIDER).flatMap((b) => b.cues ?? []))];
    expect(cues.length).toBeGreaterThan(0);
    const heard = new Set(Object.values(runs).flatMap((r) => r.ticks.flatMap((t) => t.events.flatMap((e) => (e.kind === 'cue' ? [e.cue] : [])))));
    expect(cues.filter((c) => !heard.has(c))).toEqual([]);
    const twice = (ticks: readonly Tick[]): string[] => ticks.flatMap((t) => {
      const ids = t.events.flatMap((e) => (e.kind === 'cue' && cues.includes(e.cue) ? [e.cue] : []));
      return ids.filter((id, i) => ids.indexOf(id) !== i).map((id) => `tick ${t.state.tick}: ${id} twice`);
    });
    for (const [name, r] of Object.entries(runs)) expect(twice(r.ticks), name).toEqual([]);
    // Broken: a tick whose cues are heard a second time.
    const at = runs.fight.ticks.findIndex((t) => t.events.some((e) => e.kind === 'cue' && cues.includes(e.cue)));
    const doubled = runs.fight.ticks.map((t, i) => (i === at ? { ...t, events: [...t.events, ...t.events] } : t));
    expect(twice(doubled).join('\n')).toMatch(/twice/);
  });
});

describe('the spider: the acts it reports (the lead\'s ruling of Dec 3, 2026, 2:43 AM MT)', () => {
  it('reports `hit spider` once for each hit, in the state of the opening, until the spider has fallen', () => {
    const { world, ticks } = runs.fight;
    const n = spiderNumbers(world);
    const hits = ticks.flatMap((t) => t.events.flatMap((e) => (e.kind === 'table' && e.event.kind === 'hit' ? [{ tick: t.state.tick, act: e.act, hits: e.event.hits, of: e.event.of }] : [])));
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.map((h) => h.hits)).toEqual(hits.map((_, i) => i + 1));
    expect(hits.at(-1)!.hits).toBe(hits.at(-1)!.of);
    expect(new Set(hits.map((h) => h.act))).toEqual(new Set([n.hit.act]));
    // Each hit is one swing: the spider is hurt, or falls, at the tick of the report.
    expect([...begins(ticks, 'hurt'), ...begins(ticks, 'fall')].sort((a, b) => a - b)).toEqual(hits.map((h) => h.tick));
    for (const h of hits) expect(ticks.find((t) => t.state.tick === h.tick - 1)!.state.walker.table.at).toBe(n.states.opening);
    expect(ticks.at(-1)!.state.walker.table.at).toBe(n.states.fallen);
    // A walker who never swings reports none.
    expect(runs.noHit.ticks.flatMap((t) => t.events).filter((e) => e.kind === 'table' && e.event.kind === 'hit')).toEqual([]);
  });

  it('counts a swing and not a hand that rests near: a blade held out still, within reach, hits nothing', () => {
    const world = hallWorld(true);
    const n = spiderNumbers(world);
    const plain = fighter(world, { hits: true, stepsBack: true });
    // The same fighter, whose blade is out from the first tick of the fight and never moves again.
    const held = (state: Parameters<typeof plain>[0], spider: SpiderSlot): Drive | null => {
      const drive = plain(state, spider);
      if (drive === null) return null;
      const at = state.walker.table.at;
      return at === n.states.rears || at === n.states.opening ? { forward: drive.forward, blade: plainBlade } : drive;
    };
    let plainBlade: Drive['blade'];
    for (const t of runs.fight.ticks) { const d = plain(t.state, t.spider); if (d?.blade) { plainBlade = d.blade; break; } }
    expect(plainBlade).toBeDefined();
    const ticks = run(world, atCutWebs(world, seed), MAX_TICKS, held);
    expect(ticks.some((t) => t.spider.action === 'standOff')).toBe(true);
    expect(inputsOf(world, { blade: plainBlade }).hands).not.toEqual(inputsOf(world, {}).hands);
    expect(ticks.flatMap((t) => t.events).filter((e) => e.kind === 'table' && e.event.kind === 'hit')).toEqual([]);
  });

  it('counts the stroke relative to the walker, not running, turning or lowering the whole rig', () => {
    const { world, ticks } = runs.onePlace;
    const n = spiderNumbers(world);
    const slot = (s: WorldState) => slotOf<SpiderSlot>(s, SPIDER);
    const hits = (step: ReturnType<typeof stepState>) => step.events.filter((e) =>
      e.kind === 'table' && e.event.kind === 'hit' && e.act === n.hit.act).length;
    const reach = 0.7;
    const held = (aheadM = reach) => inputsOf(world, { blade: { aheadM, highM: 1.1 } });
    const margin = (s: WorldState) => {
      const spider = slot(s);
      const body = spiderShapes(spider, s.tick, world)[0];
      return n.hitReachM + body.radiusM - len(sub(spider.blade!, body.centre));
    };

    const fast = n.hitSwingMps * world.tickSeconds;
    const stride = world.sources.config.walk.runSpeedMps * world.tickSeconds;
    expect(stride).toBeGreaterThan(fast);
    // Settle the blade in range before the strike ends. Fork the same real opening for every motion.
    const first = ticks.findIndex((t) => t.spider.action === 'standOff');
    expect(first).toBeGreaterThan(n.strikeTicks);
    let edge = ticks[first - n.strikeTicks].state;
    for (let left = n.strikeTicks; left > 2; left--) {
      const approach = held();
      if (edge.walker.feet[2] > n.walkerFight[2] - 0.2) approach.move = { forward: 1, right: 0, run: true };
      edge = stepState(world, edge, approach).state;
    }
    expect(slot(edge).action).toBe('strike');
    expect(edge.walker.table.at).toBe(n.states.opening);
    const arrive = stepState(world, edge, held()).state;
    const open = stepState(world, arrive, held()).state;
    expect(slot(open).action).toBe('standOff');
    const ready = stepState(world, open, held()).state;
    expect(margin(ready)).toBeGreaterThan(stride);

    // At the last closed read only a real, ongoing stroke should suppress the first open read.
    for (const ongoing of [false, true]) {
      const prior = held(ongoing ? reach + stride : reach);
      if (!ongoing) prior.move = { forward: 1, right: 0, run: true };
      const last = stepState(world, edge, prior).state;
      const stroke = held(reach + (ongoing ? 2 : 1) * stride);
      const entering = stepState(world, last, stroke);
      expect(hits(entering)).toBe(0);
      expect(slot(entering.state).action).toBe('standOff');
      expect(margin(entering.state)).toBeGreaterThan(0);
      expect(hits(stepState(world, entering.state, stroke))).toBe(ongoing ? 0 : 1);
    }

    for (const motion of ['run', 'turn', 'lower', 'lean', 'sidestep', 'stroke'] as const) {
      const ahead = motion === 'stroke' ? reach + stride : reach;
      let input = held(ahead);
      if (motion === 'run' || motion === 'stroke') input.move = { forward: -1, right: 0, run: true };
      if (motion === 'turn') input.turnDeg = 6;
      if (motion === 'lower') {
        const lower = (pose: typeof input.head) => ({ ...pose, p: sub(pose.p, [0, stride, 0]) });
        input = { ...input, head: lower(input.head), hands: { main: lower(input.hands.main), other: lower(input.hands.other) } };
      }
      if (motion === 'lean' || motion === 'sidestep') {
        const shift = (pose: typeof input.head) => ({ ...pose, p: sub(pose.p, [-stride, 0, 0]) });
        input.head = shift(input.head);
        if (motion === 'sidestep') input.hands = { main: shift(input.hands.main), other: shift(input.hands.other) };
      }
      const moved = stepState(world, ready, input);
      expect(hits(moved), motion).toBe(0);
      expect(slot(moved.state).action).toBe('standOff');
      expect(moved.state.walker.table.at).toBe(n.states.opening);
      if (input.move.run) expect(moved.state.walker.feet[2] - ready.walker.feet[2]).toBeCloseTo(stride, 8);
      if (motion === 'lean' || motion === 'sidestep') {
        expect(len(sub(moved.state.walker.feet, ready.walker.feet)), motion).toBeCloseTo(stride, 8);
      }
      // The spider reads the previous tick's hand. Hold it there; do not swing it back.
      const stay = { ...input, move: { forward: 0, right: 0, run: false }, turnDeg: 0 };
      const read = stepState(world, moved.state, stay);
      const movedM = len(sub(slot(read.state).blade!, slot(moved.state).blade!));
      if (motion === 'stroke' || motion === 'lean') expect(movedM, motion).toBeCloseTo(0, 8);
      else {
        expect(margin(read.state), motion).toBeGreaterThan(0);
        expect(movedM, motion).toBeGreaterThan(fast);
      }
      expect(hits(read), motion).toBe(motion === 'stroke' ? 1 : 0);
      expect(hits(stepState(world, read.state, stay)), motion).toBe(0);
    }

    // A slower in-reach sweep earns one hit by distance alone.
    const steps = Math.ceil(2 * n.sweepM / fast);
    // Cross the threshold by a small margin, rather than relying on floating-point equality.
    const by = n.sweepM / (steps - 0.25);
    expect(by).toBeLessThan(fast);
    let slow = ready;
    let count = 0;
    for (let i = 1; i <= steps + 2; i++) {
      const next = stepState(world, slow, held(reach + i * by));
      count += hits(next);
      expect(count).toBe(i <= steps ? 0 : 1);
      slow = next.state;
    }

    // The same distance made up of small rig turns is not a sweep.
    let turning = ready;
    let worldPath = 0;
    for (let i = 0; i < steps + 2; i++) {
      const next = stepState(world, turning, { ...held(), turnDeg: i % 2 ? -1 : 1 });
      const d = len(sub(slot(next.state).blade!, slot(turning).blade!));
      expect(d).toBeLessThan(fast);
      expect(margin(next.state)).toBeGreaterThan(0);
      expect(hits(next)).toBe(0);
      worldPath += d;
      turning = next.state;
    }
    expect(worldPath).toBeGreaterThan(n.sweepM);
  });

  it('reports `light spider` once, as the lantern is held up to it while it is reared, and the spider flinches at that tick', () => {
    const { world, ticks } = runs.lantern;
    const n = spiderNumbers(world);
    const lit = tableActs(ticks, n.light.act);
    expect(lit.length).toBe(1);
    expect(begins(ticks, 'flinch')).toEqual(lit);
    expect(ticks.find((t) => t.state.tick === lit[0] - 1)!.spider.action).toBe('rear');
    expect(ticks.find((t) => t.state.tick === lit[0] - 1)!.state.walker.table.at).toBe(n.states.rears);
    // No lantern held up: no report.
    expect(tableActs(runs.fight.ticks, n.light.act)).toEqual([]);
  });

  it('reports no act that is another folder\'s, none twice in a tick, and is refused none', () => {
    for (const [name, r] of Object.entries(runs)) {
      const n = spiderNumbers(r.world);
      expect(actFaults(r.world, withEvents(r.ticks), [n.hit.act, n.light.act]), name).toEqual([]);
    }
    // Broken: the same run read as if the hit were not the creatures' own; and a tick in which the hit is reported twice.
    const { world, ticks } = runs.fight;
    const n = spiderNumbers(world);
    expect(actFaults(world, withEvents(ticks), [n.light.act]).join('\n')).toMatch(/is another folder's to report/);
    const at = ticks.findIndex((t) => t.events.some((e) => e.kind === 'table' && e.event.kind === 'hit'));
    const doubled = withEvents(ticks).map((t, i) => (i === at ? { ...t, events: [...t.events, ...t.events] } : t));
    expect(actFaults(world, doubled, [n.hit.act, n.light.act]).join('\n')).toMatch(/is reported 2 times/);
  });

  it('exports the body that can be hit or lit: a ball round the spider\'s body, with the table\'s own words for the two acts', () => {
    const { world, ticks } = runs.fight;
    const n = spiderNumbers(world);
    const t = ticks.find((x) => x.spider.action === 'standOff')!;
    const shapes = bodyShapes(t.state, world);
    expect(shapes.map((s) => [s.creature, s.verb, s.thing])).toEqual([[SPIDER, n.hit.verb, n.hit.thing], [SPIDER, n.light.verb, n.light.thing]]);
    for (const s of shapes) expect(s.radiusM).toBe(Math.max(n.body[0], n.body[2]) / 2);
    // What is drawn is what is hit: at every tick of the fight the ball lies round the middle of the body as it is drawn, the abdomen turned as it is.
    const ball = ballFaults(world, spiderTicks(ticks), (slot, tick) => spiderShapes(slot, tick, world)[0].centre);
    expect(ball.turned).toBeGreaterThan(0);
    expect(ball.faults).toEqual([]);
    for (const s of spiderShapes(t.spider, t.state.tick, world)) expect(s.centre).toEqual(shapes[0].centre);
    // Where the abdomen stands unturned, that is the body's own middle, to the last figure.
    const still = ticks.find((x) => spiderPose(x.spider, x.state.tick, world).abdomenDeg === 0)!;
    expect(spiderShapes(still.spider, still.state.tick, world)[0].centre).toEqual(spiderPose(still.spider, still.state.tick, world).p);
    // Broken: a ball round the body's own middle, whatever the abdomen does.
    expect(ballFaults(world, spiderTicks(ticks), (slot, tick) => spiderPose(slot, tick, world).p).faults.join('\n')).toMatch(/the ball's middle lies \d+\.\d+ mm from the middle of the body as it is drawn/);
    const acts = world.table.areas.flatMap((a) => a.acts).filter((a) => a.thing === SPIDER && a.by === 'walker');
    expect(acts.map((a) => a.id).sort()).toEqual([n.hit.act, n.light.act].sort());
    // A state with no spider in it has no such body.
    expect(bodyShapes({ ...t.state, slots: {} }, world)).toEqual([]);
  });
});
