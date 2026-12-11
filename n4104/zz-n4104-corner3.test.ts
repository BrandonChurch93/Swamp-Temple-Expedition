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
import { alongOf, mechanism, system, UNIT, wayOut } from '../src/scenes/escape/system.ts';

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


const noPoint = makeWorld(sources, systems.map((s) => (s.name !== system.name ? s : { ...s, moving: (slot, tick, w) => { const m = s.moving(slot, tick, w); return { ...m, shapes: m.shapes.map(({ leadsTo: _none, ...x }) => x) }; } })));
it('reads the mended walk at the place', () => {
  const lines = [];
  const say = (s) => lines.push(s);
  const most = 20 * sources.config.clock.tickHz;
  const on = gapPoint(sources, 1.2);
  const p = [on[0] + across[0] * 0.2, on[1], on[2] + across[1] * 0.2];
  const r0 = walk(p, yawOfOff(85), noPoint, most);
  const place = r0.state.walker.feet;
  say(`in a copy whose side names no point, from 1.2 m inside, 0.20 m beside at 85 degrees: through ${r0.through}, ticks ${r0.ticks}, stands at [${place[0].toFixed(4)}, ${place[2].toFixed(4)}], ${besideM(place).toFixed(3)} m beside, ${insideM(sources, place).toFixed(3)} m inside`);
  const r1 = walk(p, yawOfOff(85), world, most);
  say(`in the world as it stands, the same walk: through ${r1.through}, ticks ${r1.ticks}, ends [${r1.state.walker.feet[0].toFixed(3)}, ${r1.state.walker.feet[2].toFixed(3)}]`);
  for (let o = -90; o <= 90; o += 5) {
    const r3 = walk(place, yawOfOff(o), world, most);
    say(`from the place at ${o} degrees: through ${r3.through}, ticks ${r3.ticks}, ends [${r3.state.walker.feet[0].toFixed(3)}, ${r3.state.walker.feet[2].toFixed(3)}]`);
  }
  writeFileSync(resolve(process.env.N3848_OUT, 'corner3.txt'), lines.join('\n') + '\n');
});
