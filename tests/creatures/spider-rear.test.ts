// The spider's reared pose, held in the camera of the picture it is judged beside (the deputy's note n4383 of
// Dec 12, 2026, 12:35 AM MT: "the spider rears with its eight legs spread wide and bent, the feet of the hind legs
// on the floor, the body low between them, its face toward the walker").
//
// Nothing is drawn here. The view is found in config/showcase.json by code: the view of the spider's unit that
// stands beside a picture of `keys`; its camera comes from world/layout.json through src/build/view-cameras.ts, its
// state and its tick from the view's own words. The legs measured are the legs as they are drawn (./skin.ts: three
// bones each, bent by the rows of ./bend.json), not the rig's two bones. A place in the frame is told as a share of
// its width from the left and of its height from the top.
//
// What is held, at the view's tick:
//   - the feet of the hind pairs, and only they, stand on the floor;
//   - every knee is bent;
//   - every raised foot and every raised knee lies inside the frame; the first pair is a wide V, each foot over its
//     knee and each knee over its hip; the second pair is an arch, its knee the highest point of the leg;
//   - the body is low: the face lies under the first pair's knees; and its front end is turned toward the camera.
// And through a whole rear, its strike and the stand-off that follows a step back, in the test hall: nothing slides,
// no leg misses its foot, nothing goes through the floor or the body, no joint is past its limit.
//
// The numbers of OWN are this case's own (how wide, how bent, how near): none of them is a number of the build.
// Each hold is red once on a broken copy of the config or of the rows.
import { describe, expect, it } from 'vitest';
import type { Vec3, World } from '../../src/walk/contract.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { viewCameras } from '../../src/build/view-cameras.ts';
import { cross, dot, sub, turned, unit } from '../../src/creatures/math.ts';
import bendOf from '../../src/creatures/spider/bend.json';
import body from '../../src/creatures/spider/body.json';
import { PAIRS, RAISED_PAIRS, SPIDER, bodyPieces, floorUnder, spiderNumbers, spiderPose, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { spiderSkin, type BendRow, type SpiderRecord } from '../../src/creatures/spider/skin.ts';
import { bodyFaults, floorFaults, jointFaults, limitsOf, reachFaults, slideFaults, spiderTicks } from './checks.ts';
import { atCutWebs, fighter, hallWorld, run, sources, type Tick } from './hall.ts';

/** This case's own numbers. */
const OWN = {
  /** A knee is bent: no drawn knee stands open wider than this, in degrees. */
  kneeMostDeg: 125,
  /** The first pair's feet stand at least this share of the frame's width apart: a wide V. */
  raisedSpreadLeast01: 0.4,
  /** The front end of the body points at the camera within this, in degrees. */
  faceOffMostDeg: 60,
  /** A broken copy's steep pitch, as a share of the config's own. */
  steepPitchTimes: 1.6,
  /** How far into the view's state a broken copy reads it, in step times after the rise: a foot that plants again is then in its step. */
  midStepAfterRise: 0.5,
  /** A broken copy's held feet, this many times as far ahead of the body. */
  farTimes: 4,
  /** The most ticks a run of the hall takes here. */
  ticksMost: 6000,
} as const;

const record = body as unknown as SpiderRecord;
type Sources = typeof sources;
interface View { unit?: string; beside?: string; state?: { preset: string; tick: number } }
const buildOf = (from: Sources): Record<string, unknown> => (from.config as unknown as { creatures: { spider: { build: Record<string, unknown> } } }).creatures.spider.build;
/** What a way of no length counts as: never met here. */
const AHEAD: Vec3 = [0, 0, -1];
const degrees = (a: Vec3, b: Vec3): number => (Math.acos(Math.max(-1, Math.min(1, dot(unit(a, AHEAD), unit(b, AHEAD))))) * 180) / Math.PI;
const r3 = (x: number): number => Math.round(x * 1000) / 1000;

interface LegSeen { leg: number; pair: number; hip: number[]; knee: number[]; tip: number[]; kneeDeg: number; stands: boolean }
interface Seen { view: string; key: string; tick: number; legs: LegSeen[]; feetSpread01: number; floorSpread01: number; face: number[]; faceOffDeg: number; pitchDeg: number }

/** The reared spider of the judged view, as its camera has it. `atTick` is for a broken copy: the same state at another tick than the view's. */
function seenOf(from: Sources, bends: readonly BendRow[] = bendOf.pairs, atTick?: number): Seen {
  const config = from.config as unknown as { seed: number; keys: Record<string, unknown>; views: Record<string, View>; creatures: { spider: { unit: string } }; formats: { sceneStill: { width: number; height: number } } };
  const found = Object.entries(config.views).filter(([, v]) => v.unit === config.creatures.spider.unit && v.beside !== undefined && v.beside in config.keys && v.state !== undefined);
  expect(found.length).toBe(1);
  const [id, view] = found[0];
  const cam = viewCameras(from.config, from.layout).cameras[id] as unknown as { p: Vec3; lookAt: Vec3; vfovDeg: number };
  const world = makeWorld(from, gatherSystems());
  const n = spiderNumbers(world);
  let state = makeState(world, config.seed, view.state!.preset);
  while (state.tick < (atTick ?? view.state!.tick)) state = stepState(world, state, stillInputs(world)).state;
  const slot = slotOf<SpiderSlot>(state, SPIDER);
  expect(slot.action).toBe('rear');
  const pose = spiderPose(slot, state.tick, world);
  const skin = spiderSkin(pose, n, record, world, bends);
  // The camera: a place of the world as shares of the frame.
  const ahead = unit(sub(cam.lookAt, cam.p), AHEAD);
  const right = unit(cross(ahead, [0, 1, 0]), AHEAD);
  const up = cross(right, ahead);
  const half = Math.tan((cam.vfovDeg * Math.PI) / 360);
  const aspect = config.formats.sceneStill.width / config.formats.sceneStill.height;
  const inFrame = (at: Vec3): number[] => { const d = sub(at, cam.p); const z = dot(d, ahead); return [(dot(d, right) / (z * half * aspect) + 1) / 2, (1 - dot(d, up) / (z * half)) / 2]; };
  const legs: LegSeen[] = skin.legs.map((leg, i) => {
    const overM = leg.tip[1] - floorUnder(world, n, leg.tip[0], leg.tip[2]);
    return {
      leg: i,
      pair: i % PAIRS,
      hip: inFrame(leg.hip),
      knee: inFrame(leg.knee),
      tip: inFrame(leg.tip),
      kneeDeg: degrees(sub(leg.hip, leg.knee), sub(leg.ankle, leg.knee)),
      stands: pose.legs[i].planted && Math.abs(overM) <= n.legThickM,
    };
  });
  const spreadOf = (xs: number[]): number => (xs.length === 0 ? 0 : Math.max(...xs) - Math.min(...xs));
  // The front box of the body: its front end's middle, and the way it points.
  const front = bodyPieces(pose.p, pose.q, pose.abdomenDeg, n)[0];
  const along = turned(front.q, [0, 0, -front.size[2] / 2]);
  const face: Vec3 = [front.p[0] + along[0], front.p[1] + along[1], front.p[2] + along[2]];
  return {
    view: id,
    key: view.beside!,
    tick: state.tick,
    legs,
    feetSpread01: spreadOf(legs.map((l) => l.tip[0])),
    floorSpread01: spreadOf(legs.filter((l) => l.stands).map((l) => l.tip[0])),
    face: inFrame(face),
    faceOffDeg: degrees(along, sub(cam.p, face)),
    pitchDeg: pose.carry.pitchDeg,
  };
}

/** What of the reared pose does not hold, in words. */
function poseFaults(seen: Seen): string[] {
  const out: string[] = [];
  const name = (l: LegSeen): string => `leg ${l.leg} (pair ${l.pair + 1})`;
  const inside = (at: number[]): boolean => at.every((v) => v >= 0 && v <= 1);
  for (const l of seen.legs) {
    const hind = l.pair >= RAISED_PAIRS;
    if (hind !== l.stands) out.push(`${name(l)} ${l.stands ? 'stands on the floor' : 'is in the air'}`);
    if (l.kneeDeg > OWN.kneeMostDeg) out.push(`${name(l)} is straight at the knee: ${r3(l.kneeDeg)} degrees`);
    if (!hind && !(inside(l.tip) && inside(l.knee))) out.push(`${name(l)} leaves the frame: knee ${JSON.stringify(l.knee.map(r3))}, foot ${JSON.stringify(l.tip.map(r3))}`);
    if (l.pair === 0 && !(l.tip[1] < l.knee[1] && l.knee[1] < l.hip[1])) out.push(`${name(l)} does not rise from hip to knee to foot`);
    if (l.pair === 0 && seen.face[1] <= l.knee[1]) out.push(`the face stands over the knee of ${name(l)}: the body is not low`);
    if (l.pair > 0 && l.pair < RAISED_PAIRS && !(l.knee[1] < l.hip[1] && l.knee[1] < l.tip[1])) out.push(`${name(l)} is no arch: its knee is not its highest point`);
  }
  const first = seen.legs.filter((l) => l.pair === 0).map((l) => l.tip[0]);
  if (Math.max(...first) - Math.min(...first) < OWN.raisedSpreadLeast01) out.push(`the first pair's feet stand ${r3(Math.max(...first) - Math.min(...first))} of the frame apart: no wide V`);
  if (seen.faceOffDeg > OWN.faceOffMostDeg) out.push(`the front end points ${r3(seen.faceOffDeg)} degrees off the camera`);
  return out;
}

/** A copy of the sources with numbers of the spider's build changed. */
function brokenBy(change: (build: Record<string, unknown>) => void): Sources {
  const copy = structuredClone(sources);
  change(buildOf(copy));
  return copy;
}

/** A run of the hall as its actions in turn, each with its ticks. */
function partsOf(ticks: readonly Tick[]): { action: string; ticks: Tick[] }[] {
  const out: { action: string; ticks: Tick[] }[] = [];
  for (const t of ticks) {
    if (out.at(-1)?.action !== t.spider.action) out.push({ action: t.spider.action, ticks: [] });
    out.at(-1)!.ticks.push(t);
  }
  return out;
}

/** The parts of a run from its first rear on: as many as `actions` names, and nothing where they do not follow one another so. */
function fromFirstRear(ticks: readonly Tick[], actions: readonly string[]): Tick[][] {
  const parts = partsOf(ticks);
  const at = parts.findIndex((p) => p.action === actions[0]);
  const got = at < 0 ? [] : parts.slice(at, at + actions.length);
  return got.length === actions.length && got.every((p, i) => p.action === actions[i]) ? got.map((p) => p.ticks) : [];
}

describe('the spider reared, in the camera of its picture', () => {
  it('stands as the picture has it: hind feet on the floor, knees bent, the fore pairs a V and an arch, the face low and toward the camera', () => {
    const seen = seenOf(sources);
    const say = (l: LegSeen): string => `${l.leg}: knee ${JSON.stringify(l.knee.map(r3))} foot ${JSON.stringify(l.tip.map(r3))} ${r3(l.kneeDeg)} deg${l.stands ? ' on the floor' : ''}`;
    console.log(`spider, reared: view ${seen.view} beside ${seen.key}, tick ${seen.tick}; pitch ${r3(seen.pitchDeg)} deg; the feet ${r3(seen.feetSpread01)} of the frame apart, those on the floor ${r3(seen.floorSpread01)}; ${seen.legs.filter((l) => l.stands).length} legs on the floor; face ${JSON.stringify(seen.face.map(r3))}, ${r3(seen.faceOffDeg)} deg off the camera; legs ${seen.legs.map(say).join('; ')}`);
    expect(poseFaults(seen)).toEqual([]);
  });

  it('is red on broken copies: a steep pitch, a high body, held feet out of the frame, close together or low, knees carried down, a foot in its step', () => {
    // Broken: a body tipped up steeply. Its front end points over the camera.
    const steep = brokenBy((b) => { b.rearPitchDegrees = (b.rearPitchDegrees as number) * OWN.steepPitchTimes; });
    expect(poseFaults(seenOf(steep)).some((f) => f.includes('degrees off the camera'))).toBe(true);

    // Broken: the first pair's feet held twice as far ahead of the body. The legs stretch straight and their ends leave the frame.
    const far = brokenBy((b) => { b.rearFeetM = (b.rearFeetM as number[][]).map((at, pair) => (pair === 0 ? [at[0], at[1], at[2] * 2] : at)); });
    const out = poseFaults(seenOf(far));
    expect(out.some((f) => f.includes('leaves the frame'))).toBe(true);
    expect(out.some((f) => f.includes('straight at the knee'))).toBe(true);

    // Broken: a body lifted three times as high as it rears. The face stands over the knees of the first pair.
    const lifted = brokenBy((b) => { b.rearLiftM = (b.rearLiftM as number) * 3; });
    expect(poseFaults(seenOf(lifted)).some((f) => f.includes('the body is not low'))).toBe(true);

    // Broken: the first pair's feet held close together over the head. No wide V.
    const close = brokenBy((b) => { b.rearFeetM = (b.rearFeetM as number[][]).map((at, pair) => (pair === 0 ? [at[0] / 4, at[1], at[2]] : at)); });
    expect(poseFaults(seenOf(close)).some((f) => f.includes('no wide V'))).toBe(true);

    // Broken: rows that carry the knees down. The second pair is no arch.
    const down: BendRow[] = bendOf.pairs.map((row) => ({ ...row, kneeWay: row.kneeWay.map((v, axis) => (axis === 1 ? -v : v)) }));
    expect(poseFaults(seenOf(sources, down)).some((f) => f.includes('is no arch'))).toBe(true);

    // Broken: the first pair's feet held as far under the body's line as they are held over it. The legs do not rise.
    const low = brokenBy((b) => { b.rearFeetM = (b.rearFeetM as number[][]).map((at, pair) => (pair === 0 ? [at[0], -at[1], at[2]] : at)); });
    expect(poseFaults(seenOf(low)).some((f) => f.includes('does not rise'))).toBe(true);

    // Broken: the same state read half a step after the rise, as the first foot plants again. A hind foot is in the air.
    const n = spiderNumbers(makeWorld(sources, gatherSystems()));
    expect(poseFaults(seenOf(sources, bendOf.pairs, n.rearRiseTicks + Math.round(n.stepTicks * OWN.midStepAfterRise))).some((f) => f.includes('is in the air'))).toBe(true);
  });

  it('plays through a rear, its strike and the stand-off after a step back, and nothing slides, misses or goes through', () => {
    const limits = limitsOf();
    const faultsOf = (world: World, parts: readonly Tick[][]): string[] => {
      const all = spiderTicks(parts.flatMap((part) => part));
      return [...slideFaults(world, all, limits), ...reachFaults(world, all, limits), ...floorFaults(world, all, limits), ...jointFaults(world, all, limits), ...bodyFaults(world, all, limits)];
    };
    const played = (world: World, stepsBack: boolean, actions: readonly string[]): Tick[][] => fromFirstRear(run(world, atCutWebs(world, sources.config.seed), OWN.ticksMost, fighter(world, { hits: false, stepsBack })), actions);
    // He stands: the spider rears and strikes.
    const world = hallWorld(false);
    const stood = played(world, false, ['rear', 'strike']);
    expect(stood.length).toBe(2);
    expect(faultsOf(world, stood)).toEqual([]);
    // He steps back: the strike falls short, the spider stands off and rears again.
    const apart = hallWorld(true);
    const backed = played(apart, true, ['rear', 'strike', 'standOff', 'rear', 'strike']);
    expect(backed.length).toBe(5);
    expect(faultsOf(apart, backed)).toEqual([]);
    console.log(`spider, reared, in the hall: he stands, a rear of ${stood[0].length} ticks and a strike of ${stood[1].length}; he steps back, ${backed.map((part) => `${part[0].spider.action} ${part.length}`).join(', ')}`);

    // Broken: the first pair's feet held four times as far ahead of the body as it rears. No leg reaches them.
    const far = hallWorld(false, brokenBy((b) => { b.rearFeetM = (b.rearFeetM as number[][]).map((at, pair) => (pair === 0 ? [at[0], at[1], at[2] * OWN.farTimes] : at)); }));
    expect(faultsOf(far, played(far, false, ['rear', 'strike'])).length).toBeGreaterThan(0);
  });
});
