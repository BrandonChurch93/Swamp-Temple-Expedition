// tools_builder, n4714 point 2 (the lead's mail 63, 1.4): the reared spider's hind legs by code, for a plan in numbers.
// Nothing is drawn. Copies of the sources with creatures.spider.build.rearStandRadiusM changed, in memory only.
import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import type { Vec3 } from '../../../../src/walk/contract.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
import { viewCameras } from '../../../../src/build/view-cameras.ts';
import { cross, dot, sub, unit } from '../../../../src/creatures/math.ts';
import body from '../../../../src/creatures/spider/body.json';
import { PAIRS, RAISED_PAIRS, SPIDER, spiderNumbers, spiderPose, type SpiderSlot } from '../../../../src/creatures/spider/rig.ts';
import { spiderSkin, type SpiderRecord } from '../../../../src/creatures/spider/skin.ts';
import { drawnSpanM, rearedSpanM, spanShare, viewOf } from '../../../../src/perform/view.ts';
import { sources } from '../../../../tests/creatures/hall.ts';

const record = body as unknown as SpiderRecord;
const AHEAD: Vec3 = [0, 0, -1];
const r3 = (x: number): number => Math.round(x * 1000) / 1000;
const W = 1280, H = 720;
const CANDS: Record<string, unknown>[] = JSON.parse(process.env.CANDS ?? '[{"rearStandRadiusM":[2.0,1.85]},{"rearStandRadiusM":[1.8,1.85]}]');
const OUT = process.env.OUT ?? 'out/work/play/n4714-plan/stance.json';

it('measures', () => {
  const rows: unknown[] = [];
  for (const cand of CANDS) {
    const copy = structuredClone(sources);
    const config = copy.config as unknown as { seed: number; views: Record<string, { state?: { preset: string; tick: number } }>; creatures: { spider: { build: Record<string, unknown> } } };
    Object.assign(config.creatures.spider.build, cand);
    const layout = copy.layout as unknown as { areas: { id: unknown; unit?: string; solids?: { name: string; kind: string; centre: number[]; size: number[] }[] }[] };
    const world = makeWorld(copy, gatherSystems());
    const n = spiderNumbers(world);
    const view = config.views['spider.test'].state!;
    let state = makeState(world, config.seed, view.preset);
    while (state.tick < view.tick) state = stepState(world, state, stillInputs(world)).state;
    const slot = slotOf<SpiderSlot>(state, SPIDER);
    const pose = spiderPose(slot, state.tick, world);
    const skin = spiderSkin(pose, n, record, world);
    // The rear's last tick, with a walker who stands still.
    let later = state; let last = pose; let lastTick = state.tick;
    for (let i = 0; i < 400; i += 1) {
      later = stepState(world, later, stillInputs(world)).state;
      const s = slotOf<SpiderSlot>(later, SPIDER);
      if (s.action !== 'rear') break;
      last = spiderPose(s, later.tick, world); lastTick = later.tick;
    }
    const hall = layout.areas.filter((a) => (a.solids ?? []).some((s) => s.name === 'Giant spider'));
    const piers = hall.flatMap((a) => a.solids ?? []).filter((s) => s.kind === 'pillar');
    const cams = viewCameras(copy.config, copy.layout).cameras as unknown as Record<string, { p: Vec3; lookAt: Vec3; vfovDeg: number }>;
    const views: Record<string, unknown> = {};
    for (const id of ['spider.test', 'spider.walker']) {
      // spider.walker: the place in plan and the heading of spider.test's camera, at walk.eyeHeightM over the floor, level;
      // its frame is the walker's own (formats.captureFovDegrees across, src/perform/view.ts viewOf).
      const of = cams['spider.test'];
      const eye = (copy.config as unknown as { walk: { eyeHeightM: number } }).walk.eyeHeightM;
      const cam = id === 'spider.test' ? of : { p: [of.p[0], n.floorY + eye, of.p[2]] as Vec3, lookAt: [of.lookAt[0], n.floorY + eye, of.lookAt[2]] as Vec3, vfovDeg: (Math.atan(viewOf(world).halfHigh) * 360) / Math.PI };
      const ahead = unit(sub(cam.lookAt, cam.p), AHEAD);
      const right = unit(cross(ahead, [0, 1, 0]), AHEAD);
      const up = cross(right, ahead);
      const half = Math.tan((cam.vfovDeg * Math.PI) / 360);
      const px = (at: Vec3): number[] => { const d = sub(at, cam.p); const z = dot(d, ahead); return [((dot(d, right) / (z * half * (W / H)) + 1) / 2) * W, ((1 - dot(d, up) / (z * half)) / 2) * H, z]; };
      const legs = skin.legs.map((leg, i) => ({ leg, i })).filter(({ i }) => i % PAIRS >= RAISED_PAIRS).map(({ leg, i }) => {
        const side = Math.sign(leg.tip[0] - pose.p[0]);
        const [k, a, t] = [px(leg.knee), px(leg.ankle), px(leg.tip)];
        const lean = (from: number[], to: number[]): number => (Math.atan2(side * (to[0] - from[0]), to[1] - from[1]) * 180) / Math.PI;
        const lineAtRow = (x: number): number | null => { for (let z = cam.p[2] - 0.5; z > cam.p[2] - 20; z -= 0.002) { const w = px([x, 0, z]); if (w[2] > 0 && w[1] <= t[1]) return w[0]; } return null; };
        const pierPx = lineAtRow(side * 2.2);
        // The floor line of the side wall at the foot's row of the frame, and the nearest pier's inner foot edge.
        const wallX = side * 2.5;
        const wallPx = lineAtRow(wallX);
        const pierGaps = piers.filter((p) => Math.sign(p.centre[0]) === side).map((p) => ({
          pier: p.name,
          planM: r3(Math.hypot(Math.max(0, Math.abs(leg.tip[0] - p.centre[0]) - p.size[0] / 2), Math.max(0, Math.abs(leg.tip[2] - p.centre[2]) - p.size[2] / 2))),
          besideItsFace: Math.abs(leg.tip[2] - p.centre[2]) <= p.size[2] / 2,
        })).sort((x, y) => x.planM - y.planM).slice(0, 1);
        return {
          leg: i, pair: (i % PAIRS) + 1, side,
          worldTip: leg.tip.map(r3), worldKnee: leg.knee.map(r3), worldAnkle: leg.ankle.map(r3),
          tipToWallFaceM: r3(2.5 - Math.abs(leg.tip[0])),
          kneePx: k.slice(0, 2).map(Math.round), anklePx: a.slice(0, 2).map(Math.round), tipPx: t.slice(0, 2).map(Math.round),
          leanKneeToTipDeg: r3(lean(k, t)), leanAnkleToTipDeg: r3(lean(a, t)), leanKneeToAnkleDeg: r3(lean(k, a)),
          tipOutOfKneePx: Math.round(side * (t[0] - k[0])),
          wallFloorLinePxFromTip: wallPx === null ? null : Math.round(side * (wallPx - t[0])),
          pierFaceFloorLinePxFromTip: pierPx === null ? null : Math.round(side * (pierPx - t[0])),
          piers: pierGaps,
        };
      });
      views[id] = { cam: { p: cam.p.map(r3), lookAt: cam.lookAt.map(r3), vfovDeg: cam.vfovDeg }, legs };
    }
    const across = (p: typeof pose): number[] => p.legs.map((leg) => r3(Math.hypot(leg.tip[0] - p.p[0], leg.tip[2] - p.p[2])));
    rows.push({
      cand, tick: state.tick, action: slot.action, ticksIntoRear: state.tick - slot.since, rearTicks: n.rearTicks,
      body: pose.p.map(r3), yawDeg: slot.body.yawDeg,
      drawnSpanAtViewM: r3(drawnSpanM(pose)), lastRearTick: lastTick, drawnSpanAtLastRearTickM: r3(drawnSpanM(last)),
      feetFromBodyAtView: across(pose), feetFromBodyAtLast: across(last),
      rearedSpanOfTheLimitM: r3(rearedSpanM(world)), limitShare: spanShare(world, n.strikeReachM, rearedSpanM(world)),
      shareAtStrikeReachAtLast: spanShare(world, n.strikeReachM, drawnSpanM(last)),
      views,
    });
  }
  writeFileSync(OUT, JSON.stringify(rows, null, 1));
});
