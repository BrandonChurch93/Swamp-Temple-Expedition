// A scratch of far's (git-ignored; laid in tests/ for one run and moved out after), for the deputy's note n4094:
// by node, numbers only. Where the 30 of the sweep stand, what stands round that place, and which solid the walk
// asks first there. Nothing under src is written.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { it } from 'vitest';
import { DesktopDevice } from '../src/capture/desktop.ts';
import { bottomOf, facing, gapOrDepth, inside, topOf, turned } from '../src/walk/geometry.ts';
import { desktopNumbersOf } from '../src/walk/person.ts';
import { readWalkSources } from '../src/walk/sources-node.ts';
import { makeState, makeWorld, stepState } from '../src/walk/state.ts';
import { thingOf } from '../src/scenes/area.ts';
import { gapPoint, insideM, shutRows, UNIT as GATE } from '../src/scenes/gate/system.ts';
import { slotAt } from '../src/scenes/logrun/blockout.ts';
import { systems } from '../src/scenes/systems.ts';
import { alongOf, mechanism, UNIT, wayOut } from '../src/scenes/escape/system.ts';

const ROOT = resolve(__dirname, '..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, systems);
const seed = sources.config.seed;
const half = sources.config.walk.bodyWidthM / 2;
const follows = shutRows(world).follows;
const g = gapPoint(sources, 0);
const g1 = gapPoint(sources, 1);
const inward = [g1[0] - g[0], g1[2] - g[2]];
const door = thingOf(sources, GATE, 'door');
const side = Math.sign(-inward[1] * (door.centre[0] - g[0]) + inward[0] * (door.centre[2] - g[2])) || 1;
const across = [-inward[1] * side, inward[0] * side];
const way = wayOut(sources);
const besideM = (p) => (p[0] - g[0]) * across[0] + (p[2] - g[2]) * across[1];

function stateAt(p, yawDeg, w) {
  const base = makeState(w, seed, UNIT);
  const tools = Object.fromEntries(Object.keys(base.walker.table.tools).map((t) => [t, base.walker.table.tools[t]]));
  return { ...base, walker: { ...base.walker, rig: { p: [...p], yawDeg }, feet: [...p], table: { ...base.walker.table, at: follows, tools } }, slots: { ...base.slots, [UNIT]: { ...slotAt(mechanism, w, seed, follows), alongM: alongOf(way, p) } } };
}
function deviceOf(state) {
  const device = new DesktopDevice(desktopNumbersOf(world));
  if (state.walker.grip.main) device.press(0);
  if (state.walker.grip.other) device.press(2);
  device.key('KeyW', true);
  return device;
}
function walk(p, yawDeg, w, most) {
  let state = stateAt(p, yawDeg, w);
  const device = deviceOf(state);
  let still = 0;
  for (let i = 1; i <= most; i++) {
    const was = state.walker.feet;
    state = stepState(w, state, device.take()).state;
    if (state.walker.table.at !== follows) return { through: true, ticks: i, state };
    still = Math.hypot(state.walker.feet[0] - was[0], state.walker.feet[2] - was[2]) < 1e-7 ? still + 1 : 0;
    if (still >= 90) return { through: false, ticks: i, state };
  }
  return { through: false, ticks: most, state };
}
const yawOut = [0, 90, 180, 270].map((yawDeg) => {
  let state = stateAt(gapPoint(sources, 3), yawDeg, world);
  const device = deviceOf(state);
  for (let i = 0; i < 10; i++) state = stepState(world, state, device.take()).state;
  return { yawDeg, inM: insideM(sources, state.walker.feet) };
}).sort((a, b) => a.inM - b.inM)[0].yawDeg;
const turnsToDoor = (() => { const f = facing(yawOut + 1); return f[0] * across[0] + f[1] * across[1] > 0 ? 1 : -1; })();
const yawOfOff = (off) => yawOut + off * turnsToDoor;

it('reads the place where the 30 stand', () => {
  const lines = [];
  const say = (s) => lines.push(s);
  const on = gapPoint(sources, 1.2);
  const p = [on[0] + across[0] * 0.2, on[1], on[2] + across[1] * 0.2];
  const off = 85;
  const r = walk(p, yawOfOff(off), world, 20 * sources.config.clock.tickHz);
  const feet = r.state.walker.feet;
  say(`from 1.2 m inside, 0.20 m beside, ${off} degrees toward the door's side: through ${r.through}, ticks ${r.ticks}; stands at [${feet[0].toFixed(4)}, ${feet[1].toFixed(4)}, ${feet[2].toFixed(4)}], ${besideM(feet).toFixed(3)} m beside the gap's line, ${insideM(sources, feet).toFixed(3)} m inside`);
  say(`the gap's middle [${g[0].toFixed(3)}, ${g[2].toFixed(3)}]; inward [${inward[0].toFixed(3)}, ${inward[1].toFixed(3)}]; across (toward the door's side) [${across[0].toFixed(3)}, ${across[1].toFixed(3)}]; half a body ${half}`);
  // The solids in the walk's own order: the ground's first, then the systems' moving ones (src/walk/state.ts, `stops`).
  const ground = world.ground.solids.map((s) => ({ id: s.id, shape: s.shape, led: false, from: 'ground' }));
  const moving = world.systems.flatMap((s) => (s.moving?.(r.state.slots[s.name], r.state.tick, world)?.shapes ?? []).filter((m) => m.solid).map((m) => ({ id: m.id, shape: m.shape, led: !!m.leadsTo, from: s.name })));
  const all = [...ground, ...moving];
  const y = feet[1];
  const inHeight = (s) => !(topOf(s) <= y + sources.config.walk.build.stepRiseM + 1e-6 || bottomOf(s) >= y + sources.config.walk.eyeHeightM);
  const f = facing(yawOfOff(off));
  const d = (sources.config.walk.walkSpeedMps / sources.config.clock.tickHz);
  const stopsMove = (s, mx, mz) => { const gt = gapOrDepth(s, feet[0] + mx, feet[2] + mz); return inHeight(s) && gt < half && gt < gapOrDepth(s, feet[0], feet[2]); };
  say(`the move of one tick: [${(f[0] * d).toFixed(4)}, ${(f[1] * d).toFixed(4)}] (${d.toFixed(4)} m)`);
  all.forEach((s, i) => {
    const gap = gapOrDepth(s.shape, feet[0], feet[2]);
    if (!inHeight(s.shape) || gap > half + 0.05) return;
    const sh = s.shape;
    say(`near: order ${i} of ${all.length} (${s.from}) id "${s.id}" ${sh.kind} centre [${sh.centre.map((v) => v.toFixed(3)).join(', ')}] ${sh.kind === 'box' ? `size [${sh.size.map((v) => v.toFixed(3)).join(', ')}] turn ${sh.turnYDeg ?? 0}` : `radius ${sh.radiusM}`}; gap to his middle ${gap.toFixed(4)} m; leads ${s.led}; stops the whole move ${stopsMove(sh, f[0] * d, f[1] * d)}`);
  });
  const floorsAt = (x, z) => world.ground.floors.filter((fl) => inside(fl.shape, x, z)).map((fl) => `${fl.id}@${topOf(fl.shape).toFixed(3)}`).join(', ') || 'none';
  say(`floors under his feet: ${floorsAt(feet[0], feet[2])}; under the whole move's end: ${floorsAt(feet[0] + f[0] * d, feet[2] + f[1] * d)}`);
  // The parts of the move along each near solid's sides, as the walk's `along` lays them, and what stops each.
  all.forEach((s, i) => {
    if (!stopsMove(s.shape, f[0] * d, f[1] * d) || s.shape.kind !== 'box') return;
    const [lx, lz] = turned(f[0] * d, f[1] * d, -s.shape.turnYDeg);
    for (const m of [turned(lx, 0, s.shape.turnYDeg), turned(0, lz, s.shape.turnYDeg)]) {
      const blockers = all.filter((o) => stopsMove(o.shape, m[0], m[1])).map((o) => o.id);
      say(`the move's part along a side of "${s.id}" (order ${i}) [${m[0].toFixed(4)}, ${m[1].toFixed(4)}], ${Math.hypot(m[0], m[1]).toFixed(4)} m: ${blockers.length ? `stopped by ${blockers.join(', ')}` : 'free of every solid'}; floors under its end: ${floorsAt(feet[0] + m[0], feet[2] + m[1])}`);
    }
  });
  const first = all.findIndex((s) => stopsMove(s.shape, f[0] * d, f[1] * d));
  say(`the first that stops the whole move, in the walk's order: ${first < 0 ? 'none' : `order ${first}, id "${all[first].id}", leads ${all[first].led}`}`);
  const firstLed = all.findIndex((s) => s.led && stopsMove(s.shape, f[0] * d, f[1] * d));
  say(`the first that leads and stops the whole move: ${firstLed < 0 ? 'none' : `order ${firstLed}, id "${all[firstLed].id}"`}`);
  // A move of the same length toward the gap's middle along the led side: is it free?
  if (firstLed >= 0) {
    const sh = all[firstLed].shape;
    for (const [wx, wz] of sh.kind === 'round' ? [[sh.centre[2] - feet[2], feet[0] - sh.centre[0]].map((v, _i, a) => v / Math.hypot(a[0], a[1]))] : [turned(1, 0, sh.turnYDeg), turned(0, 1, sh.turnYDeg)]) {
      const toward = Math.sign(wx * (g[0] - feet[0]) + wz * (g[2] - feet[2]));
      const m = [wx * toward * d, wz * toward * d];
      const blockers = all.filter((s) => stopsMove(s.shape, m[0], m[1])).map((s) => s.id);
      say(`a part along the led side toward the gap [${m[0].toFixed(4)}, ${m[1].toFixed(4)}]: ${blockers.length ? `stopped by ${blockers.join(', ')}` : 'free of every solid'}`);
    }
  }
  // The same walk in a copy of the world with the first stop taken out of the ground.
  if (first >= 0 && all[first].from === 'ground') {
    const copy = { ...world, ground: { ...world.ground, solids: world.ground.solids.filter((s) => s.id !== all[first].id) } };
    const r2 = walk(p, yawOfOff(off), copy, 20 * sources.config.clock.tickHz);
    say(`the same walk with "${all[first].id}" out of the ground (a copy): through ${r2.through}, ticks ${r2.ticks}`);
    const e = r2.state.walker.feet;
    say(`  he stands at [${e[0].toFixed(4)}, ${e[2].toFixed(4)}], ${besideM(e).toFixed(3)} m beside, ${insideM(sources, e).toFixed(3)} m inside; floors under his feet: ${floorsAt(e[0], e[2])}; under the next move's end: ${floorsAt(e[0] + f[0] * d, e[2] + f[1] * d)}`);
    const all2 = all.filter((s) => s.id !== all[first].id);
    all2.forEach((s) => { const gap = gapOrDepth(s.shape, e[0], e[2]); if (inHeight(s.shape) && gap <= half + 0.05) say(`  near there: "${s.id}" (${s.from}) gap ${gap.toFixed(4)} m, leads ${s.led}`); });
  }
  // From the place where he stands: W held at each heading 15 degrees apart, the rig turned and nothing else.
  for (let o = -90; o <= 90; o += 15) {
    const r3 = walk(feet, yawOfOff(o), world, 20 * sources.config.clock.tickHz);
    say(`from the stand place at ${o} degrees: through ${r3.through}, ticks ${r3.ticks}, ends [${r3.state.walker.feet[0].toFixed(3)}, ${r3.state.walker.feet[2].toFixed(3)}]`);
  }
  // The other starts of the 30: the least heading at which he stands, from each line and place.
  for (const inM of [1.2, 0.75, 0.55]) {
    const on2 = gapPoint(sources, inM);
    for (const k of [1, 6, 11]) {
      const q = [on2[0] + across[0] * 0.2 * k, on2[1], on2[2] + across[1] * 0.2 * k];
      const stood = [];
      for (let o = 50; o <= 85; o += 5) { const r4 = walk(q, yawOfOff(o), world, 20 * sources.config.clock.tickHz); if (!r4.through) stood.push(`${o}:[${r4.state.walker.feet[0].toFixed(2)}, ${r4.state.walker.feet[2].toFixed(2)}]`); }
      say(`line ${inM} m inside, ${(0.2 * k).toFixed(2)} m beside: stands at ${stood.join(' ') || 'no heading from 50 to 85'}`);
    }
  }
  writeFileSync(resolve(process.env.N3848_OUT, 'corner2.txt'), lines.join('\n') + '\n');
});
