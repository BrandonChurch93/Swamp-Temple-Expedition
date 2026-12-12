// The reared spider's raised limbs and its abdomen, in the camera of the picture it is judged beside (the deputy's
// note n4416 of Dec 12, 2026, 2:03 AM MT, the reviewer's words on the rear: the high pair "not seen to join the
// body"; the hooked pair "closed lumps like fists" where the picture has "open arches above the head"; the abdomen
// "not a hanging ball").
//
// Nothing is drawn here. The view is found in config/showcase.json by code, as ./spider-rear.test.ts finds it: the
// view of the spider's unit that stands beside a picture of `keys`; its camera comes from world/layout.json through
// src/build/view-cameras.ts. The legs measured are the legs as they are drawn (src/creatures/spider/skin.ts: three
// bones each, bent by the rows of src/creatures/spider/bend.json). The abdomen measured is the skin of the built
// body's file, each point carried by the bones it is hung on, as a drawer of skins carries it. A place in the frame
// is told as a share of its width from the left and of its height from the top; a length in the frame as a share of
// its height.
//
// What is held, at the view's tick:
//   - the first pair is seen to join the body: its knee stands clear to the side of the second pair's thigh, which
//     rises before it;
//   - the second pair is an open crook over the head: open at the knee and at the ankle, its lower leg bent away
//     from the camera and not toward it, its end over the face;
//   - the abdomen hangs: its skin comes down near the floor, and not onto it.
// And through a whole rear, its strike and the stand-off that follows a step back, in the test hall: the abdomen's
// skin stays over the floor.
//
// The numbers of OWN are this case's own (how clear, how open, how low): none of them is a number of the build.
// Each hold is red once on a broken copy of the rows or of the hang.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Quat, Vec3, World } from '../../src/walk/contract.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { viewCameras } from '../../src/build/view-cameras.ts';
import { add, cross, dot, sub, turned, unit } from '../../src/creatures/math.ts';
import bendOf from '../../src/creatures/spider/bend.json';
import body from '../../src/creatures/spider/body.json';
import { modelFile } from '../../src/creatures/spider/draw.ts';
import { PAIRS, RAISED_PAIRS, SPIDER, bodyPieces, floorUnder, spiderNumbers, spiderPose, type SpiderNumbers, type SpiderPose, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { spiderSkin, type AbdomenHang, type BendRow, type SpiderRecord, type SpiderSkin } from '../../src/creatures/spider/skin.ts';
import { ROOT, atCutWebs, fighter, hallWorld, run, sources, type Tick } from './hall.ts';
import { WHOLE_BYTE, WHOLE_SHORT, rowsOf, sharesOf, standing, unpack } from './model.ts';

/** This case's own numbers. */
const OWN = {
  /** The first pair's knee stands at least this far to the side of the second pair's thigh, as a share of the frame's height. */
  elbowClearLeast01: 0.06,
  /** The second pair's knee is open at least this wide, in degrees. */
  crookKneeLeastDeg: 90,
  /** The second pair's ankle is open at least this wide, in degrees. */
  crookAnkleLeastDeg: 100,
  /** The second pair's ankle and its end lie at least this much further from the camera than its knee, in metres. */
  crookAwayLeastM: 0.3,
  /** The abdomen hangs low: at the view's tick its skin comes at least this near to the floor, in metres. */
  abdomenOverFloorMostM: 0.15,
  /** The abdomen's skin stays at least this far over the floor, in metres. */
  abdomenOverFloorLeastM: 0.05,
  /** A broken copy's curl of the second pair, as many times the rows' own. */
  curlTimes: 2,
  /** A broken copy's hang, as many times the file's own. */
  hangTimes: 3,
  /** The most ticks a run of the hall takes here. */
  ticksMost: 6000,
} as const;

const record = body as unknown as SpiderRecord;
const rows: readonly BendRow[] = bendOf.pairs;
const hangOf: AbdomenHang = bendOf.abdomen;
interface View { unit?: string; beside?: string; state?: { preset: string; tick: number } }
/** What a way of no length counts as: never met here. */
const AHEAD: Vec3 = [0, 0, -1];
const degrees = (a: Vec3, b: Vec3): number => (Math.acos(Math.max(-1, Math.min(1, dot(unit(a, AHEAD), unit(b, AHEAD))))) * 180) / Math.PI;
const r3 = (x: number): number => Math.round(x * 1000) / 1000;

// The skin of the built body's file: the points hung on the abdomen's bone, and those that are the body's bone's own.
const file = unpack(new Uint8Array(readFileSync(resolve(ROOT, modelFile(hallWorld(true))))));
const jointNames = (file.json.skins?.[0]?.joints ?? []).map((index) => file.json.nodes?.[index]?.name ?? '');
const restOf = standing(file.json);
interface Hung { name: string; share: number; own: Vec3 }
/** How many bones a point of a skin is hung on in a binary glTF: the format's, not the build's. */
const BONES_A_POINT = 4;
const back = (q: readonly number[]): Quat => [-q[0], -q[1], -q[2], q[3]];
/** Every point of the file with what it is hung on: each bone by its name, the share, and the point in that bone's own frame at rest. */
const hung: Hung[][] = (file.json.meshes ?? []).flatMap((mesh) => mesh.primitives.flatMap((prim) => {
  const at = rowsOf(file.json, file.bin, prim.attributes.POSITION);
  const shares = sharesOf(file.json, file.bin, prim.attributes.WEIGHTS_0);
  // The bones a point is hung on, four whole numbers a point: bytes or shorts, as the file's accessor says (the glTF format's own two kinds).
  const acc = file.json.accessors![prim.attributes.JOINTS_0];
  const bv = file.json.bufferViews![acc.bufferView];
  const wide = acc.componentType === WHOLE_BYTE.type ? WHOLE_BYTE.bytes : WHOLE_SHORT.bytes;
  const view = new DataView(file.bin.buffer, file.bin.byteOffset + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0));
  const stride = bv.byteStride ?? wide * BONES_A_POINT;
  const on = at.map((_, i) => Array.from({ length: BONES_A_POINT }, (_, c) => (wide === WHOLE_BYTE.bytes ? view.getUint8(i * stride + c) : view.getUint16(i * stride + c * wide, true))));
  return at.map((point, i) => shares[i].flatMap((share, c): Hung[] => {
    if (!(share > 0)) return [];
    const name = jointNames[on[i][c]];
    const rest = restOf.get(name)!;
    return [{ name, share, own: turned(back(rest.q), sub(point as unknown as Vec3, rest.p as unknown as Vec3)) }];
  }));
}));
const shareOn = (point: readonly Hung[], name: string): number => point.filter((h) => h.name === name).reduce((sum, h) => sum + h.share, 0);
const abdomenPoints = hung.filter((point) => shareOn(point, record.abdomen) > 0);

/** Points of the file's skin in the world, as the skeleton of a tick carries them. */
function carried(points: readonly Hung[][], skin: SpiderSkin): Vec3[] {
  const now = standing(file.json, skin.bones);
  return points.map((point) => {
    let sum: Vec3 = [0, 0, 0];
    let whole = 0;
    for (const h of point) {
      const to = now.get(h.name)!;
      const here = add(to.p as unknown as Vec3, turned(to.q as unknown as Quat, h.own));
      sum = [sum[0] + h.share * here[0], sum[1] + h.share * here[1], sum[2] + h.share * here[2]];
      whole += h.share;
    }
    return add(skin.pose.p, turned(skin.pose.q, [sum[0] / whole, sum[1] / whole, sum[2] / whole]));
  });
}
/** How far over the floor the lowest point of the abdomen's skin stands, in metres. */
function abdomenOverFloorM(world: World, n: SpiderNumbers, skin: SpiderSkin): number {
  return Math.min(...carried(abdomenPoints, skin).map((at) => at[1] - floorUnder(world, n, at[0], at[2])));
}

interface LegSeen { leg: number; pair: number; hip: number[]; knee: number[]; ankle: number[]; tip: number[]; kneeFarM: number; ankleFarM: number; tipFarM: number; kneeDeg: number; ankleDeg: number }
interface Seen { view: string; key: string; tick: number; legs: LegSeen[]; face: number[]; abdomenOverFloorM: number; aspect: number }

/** The reared spider of the judged view, as its camera has it. */
function seenOf(bends: readonly BendRow[] = rows, hang: AbdomenHang = hangOf): Seen {
  const config = sources.config as unknown as { seed: number; keys: Record<string, unknown>; views: Record<string, View>; creatures: { spider: { unit: string } }; formats: { sceneStill: { width: number; height: number } } };
  const found = Object.entries(config.views).filter(([, v]) => v.unit === config.creatures.spider.unit && v.beside !== undefined && v.beside in config.keys && v.state !== undefined);
  expect(found.length).toBe(1);
  const [id, view] = found[0];
  const cam = viewCameras(sources.config, sources.layout).cameras[id] as unknown as { p: Vec3; lookAt: Vec3; vfovDeg: number };
  const world = makeWorld(sources, gatherSystems());
  const n = spiderNumbers(world);
  let state = makeState(world, config.seed, view.state!.preset);
  while (state.tick < view.state!.tick) state = stepState(world, state, stillInputs(world)).state;
  const slot = slotOf<SpiderSlot>(state, SPIDER);
  expect(slot.action).toBe('rear');
  const pose: SpiderPose = spiderPose(slot, state.tick, world);
  const skin = spiderSkin(pose, n, record, world, bends, hang);
  // The camera: a place of the world as shares of the frame, and how far it lies from the camera's plane.
  const ahead = unit(sub(cam.lookAt, cam.p), AHEAD);
  const right = unit(cross(ahead, [0, 1, 0]), AHEAD);
  const up = cross(right, ahead);
  const half = Math.tan((cam.vfovDeg * Math.PI) / 360);
  const aspect = config.formats.sceneStill.width / config.formats.sceneStill.height;
  const farM = (at: Vec3): number => dot(sub(at, cam.p), ahead);
  const inFrame = (at: Vec3): number[] => { const d = sub(at, cam.p); const z = dot(d, ahead); return [(dot(d, right) / (z * half * aspect) + 1) / 2, (1 - dot(d, up) / (z * half)) / 2]; };
  const legs: LegSeen[] = skin.legs.map((leg, i) => ({
    leg: i,
    pair: i % PAIRS,
    hip: inFrame(leg.hip),
    knee: inFrame(leg.knee),
    ankle: inFrame(leg.ankle),
    tip: inFrame(leg.tip),
    kneeFarM: farM(leg.knee),
    ankleFarM: farM(leg.ankle),
    tipFarM: farM(leg.tip),
    kneeDeg: degrees(sub(leg.hip, leg.knee), sub(leg.ankle, leg.knee)),
    ankleDeg: degrees(sub(leg.knee, leg.ankle), sub(leg.tip, leg.ankle)),
  }));
  const front = bodyPieces(pose.p, pose.q, pose.abdomenDeg, n)[0];
  const along = turned(front.q, [0, 0, -front.size[2] / 2]);
  return {
    view: id,
    key: view.beside!,
    tick: state.tick,
    legs,
    face: inFrame(add(front.p, along)),
    abdomenOverFloorM: abdomenOverFloorM(world, n, skin),
    aspect,
  };
}

/** How far a place of the frame lies from the line between two others, as a share of the frame's height. */
function besideOf(at: readonly number[], from: readonly number[], to: readonly number[], aspect: number): number {
  const wide = (p: readonly number[]): number[] => [p[0] * aspect, p[1]];
  const [p, a, b] = [wide(at), wide(from), wide(to)];
  const run01 = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2)));
  return Math.hypot(p[0] - a[0] - run01 * (b[0] - a[0]), p[1] - a[1] - run01 * (b[1] - a[1]));
}

/** What of the raised limbs and of the abdomen does not hold, in words. */
function limbFaults(seen: Seen): string[] {
  const out: string[] = [];
  const name = (l: LegSeen): string => `leg ${l.leg} (pair ${l.pair + 1})`;
  for (const l of seen.legs) {
    if (l.pair === 0) {
      const inner = seen.legs[l.leg + 1];
      const clear = besideOf(l.knee, inner.hip, inner.knee, seen.aspect);
      if (clear < OWN.elbowClearLeast01) out.push(`${name(l)} is not seen to join the body: its knee stands ${r3(clear)} of the frame's height beside the thigh of ${name(inner)}`);
    }
    if (l.pair > 0 && l.pair < RAISED_PAIRS) {
      if (l.kneeDeg < OWN.crookKneeLeastDeg) out.push(`${name(l)} is closed at the knee: ${r3(l.kneeDeg)} degrees`);
      if (l.ankleDeg < OWN.crookAnkleLeastDeg) out.push(`${name(l)} is closed at the ankle: ${r3(l.ankleDeg)} degrees`);
      if (Math.min(l.ankleFarM, l.tipFarM) - l.kneeFarM < OWN.crookAwayLeastM) out.push(`${name(l)} is not bent away from the camera: its knee ${r3(l.kneeFarM)} m off, its ankle ${r3(l.ankleFarM)}, its end ${r3(l.tipFarM)}`);
      if (l.tip[1] >= seen.face[1]) out.push(`${name(l)} ends under the face: no crook over the head`);
    }
  }
  if (seen.abdomenOverFloorM > OWN.abdomenOverFloorMostM) out.push(`the abdomen does not hang: its skin stays ${r3(seen.abdomenOverFloorM)} m over the floor`);
  if (seen.abdomenOverFloorM < OWN.abdomenOverFloorLeastM) out.push(`the abdomen lies on the floor: ${r3(seen.abdomenOverFloorM)} m over it`);
  return out;
}

/** The ticks of a run from its first rear on, through as many actions as `actions` names: none where they do not follow one another so. */
function fromFirstRear(ticks: readonly Tick[], actions: readonly string[]): Tick[] {
  const parts: { action: string; ticks: Tick[] }[] = [];
  for (const t of ticks) {
    if (parts.at(-1)?.action !== t.spider.action) parts.push({ action: t.spider.action, ticks: [] });
    parts.at(-1)!.ticks.push(t);
  }
  const at = parts.findIndex((part) => part.action === actions[0]);
  const got = at < 0 ? [] : parts.slice(at, at + actions.length);
  return got.length === actions.length && got.every((part, i) => part.action === actions[i]) ? got.flatMap((part) => part.ticks) : [];
}

/** The lowest the abdomen's skin comes over the floor through the ticks of a run at which the body is pitched up (there alone the hang turns the abdomen), in metres. */
function lowestThrough(world: World, ticks: readonly Tick[], hang: AbdomenHang): { overM: number; tick: number; action: string; ticks: number } {
  const n = spiderNumbers(world);
  let low = { overM: Infinity, tick: -1, action: '', ticks: 0 };
  for (const t of ticks) {
    const pose = spiderPose(t.spider, t.state.tick, world);
    if (!(pose.carry.pitchDeg > 0)) continue;
    const overM = abdomenOverFloorM(world, n, spiderSkin(pose, n, record, world, rows, hang));
    low = { overM: Math.min(low.overM, overM), tick: overM < low.overM ? t.state.tick : low.tick, action: overM < low.overM ? t.spider.action : low.action, ticks: low.ticks + 1 };
  }
  return low;
}

describe('the reared spider\'s raised limbs and its abdomen, in the camera of its picture', () => {
  it('shows the first pair joining the body, the second pair an open crook over the head, the abdomen hanging low over the floor', () => {
    const seen = seenOf();
    const say = (l: LegSeen): string => `${l.leg}: knee ${JSON.stringify(l.knee.map(r3))} ${r3(l.kneeFarM)} m off, ${r3(l.kneeDeg)} deg; ankle ${JSON.stringify(l.ankle.map(r3))} ${r3(l.ankleFarM)} m off, ${r3(l.ankleDeg)} deg; end ${JSON.stringify(l.tip.map(r3))} ${r3(l.tipFarM)} m off`;
    const clear = seen.legs.filter((l) => l.pair === 0).map((l) => r3(besideOf(l.knee, seen.legs[l.leg + 1].hip, seen.legs[l.leg + 1].knee, seen.aspect)));
    console.log(`spider, reared, its limbs: view ${seen.view} beside ${seen.key}, tick ${seen.tick}; the first pair's knees ${JSON.stringify(clear)} of the frame's height beside the second pair's thighs; face ${JSON.stringify(seen.face.map(r3))}; the abdomen's skin ${r3(seen.abdomenOverFloorM)} m over the floor at its lowest (${abdomenPoints.length} points); raised legs: ${seen.legs.filter((l) => l.pair < RAISED_PAIRS).map(say).join(' | ')}`);
    expect(abdomenPoints.length).toBeGreaterThan(0);
    expect(limbFaults(seen)).toEqual([]);
  });

  it('is red on broken copies: a first knee carried straight up, a second pair on the rig\'s own foot, curled shut or bent at the camera, no hang, a hang onto the floor', () => {
    const withRow = (pair: number, change: (row: BendRow) => BendRow): BendRow[] => rows.map((row, at) => (at === pair ? change(row) : row));
    // Broken: the first pair's knee carried straight up. Its thigh rises behind the second pair's.
    const up = limbFaults(seenOf(withRow(0, (row) => ({ ...row, kneeWay: [0, 1, 0] }))));
    expect(up.some((f) => f.includes('is not seen to join the body'))).toBe(true);

    // Broken: the second pair's drawn end left on the rig's own held foot, low before the head. The leg folds shut and ends under the face.
    const held = limbFaults(seenOf(withRow(1, ({ tipM: _none, ...row }) => row)));
    expect(held.some((f) => f.includes('is closed at the knee'))).toBe(true);
    expect(held.some((f) => f.includes('no crook over the head'))).toBe(true);

    // Broken: the second pair's foot curled further. The ankle shuts.
    const shut = limbFaults(seenOf(withRow(1, (row) => ({ ...row, curlDeg: row.curlDeg * OWN.curlTimes }))));
    expect(shut.some((f) => f.includes('is closed at the ankle'))).toBe(true);

    // Broken: the second pair's drawn end carried as far toward the camera as the rows carry it away. The lower leg comes at the camera.
    const near = limbFaults(seenOf(withRow(1, (row) => ({ ...row, tipM: row.tipM!.map((v, axis) => (axis === 2 ? -v : v)) }))));
    expect(near.some((f) => f.includes('is not bent away from the camera'))).toBe(true);

    // Broken: no hang. The abdomen runs on in the body's own line.
    expect(limbFaults(seenOf(rows, { hangDeg: 0 })).some((f) => f.includes('the abdomen does not hang'))).toBe(true);

    // Broken: a hang of several times the file's. The abdomen lies on the floor.
    expect(limbFaults(seenOf(rows, { hangDeg: hangOf.hangDeg * OWN.hangTimes })).some((f) => f.includes('the abdomen lies on the floor'))).toBe(true);
  });

  it('keeps the abdomen\'s skin over the floor through a rear, its strike and the stand-off after a step back', () => {
    const played = (world: World, stepsBack: boolean, actions: readonly string[]): Tick[] => fromFirstRear(run(world, atCutWebs(world, sources.config.seed), OWN.ticksMost, fighter(world, { hits: false, stepsBack })), actions);
    // He stands: the spider rears and strikes.
    const world = hallWorld(false);
    const stoodTicks = played(world, false, ['rear', 'strike']);
    const stood = lowestThrough(world, stoodTicks, hangOf);
    // He steps back: the strike falls short, the spider stands off and rears again.
    const apart = hallWorld(true);
    const backed = lowestThrough(apart, played(apart, true, ['rear', 'strike', 'standOff', 'rear', 'strike']), hangOf);
    console.log(`spider, reared, its abdomen in the hall: he stands, ${stood.ticks} ticks pitched up, lowest ${r3(stood.overM)} m over the floor at tick ${stood.tick} (${stood.action}); he steps back, ${backed.ticks} ticks, lowest ${r3(backed.overM)} m at tick ${backed.tick} (${backed.action})`);
    expect(stood.ticks).toBeGreaterThan(0);
    expect(backed.ticks).toBeGreaterThan(0);
    expect(stood.overM).toBeGreaterThanOrEqual(OWN.abdomenOverFloorLeastM);
    expect(backed.overM).toBeGreaterThanOrEqual(OWN.abdomenOverFloorLeastM);

    // Broken: a hang of several times the file's. The abdomen goes into the floor somewhere on the way.
    expect(lowestThrough(world, stoodTicks, { hangDeg: hangOf.hangDeg * OWN.hangTimes }).overM).toBeLessThan(OWN.abdomenOverFloorLeastM);
  });
});
