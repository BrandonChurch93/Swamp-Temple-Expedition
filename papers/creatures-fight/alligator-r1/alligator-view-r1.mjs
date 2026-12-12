// A view of the alligator from the walker's stop, at ticks of its own: the walker, the camera and what stands
// between his eyes and the animal, read by code, in node.
//   node alligator-view.mjs --root <a tree of the repo> --view <a view of config/showcase.json> --ticks 404,384,365 --out <folder> [--rule eyes]
// It makes the world the folders hand in (src/walk/systems.ts), makes the state of the view's preset with the
// config's seed and steps it with no inputs, as the page does for a view's state (src/capture/interface.ts).
// At each tick asked for, and at the tick the view names today, it reads:
//   (a) the walker's feet and eyes;
//   (b) the look point by a rule: the middle of the animal (the rule of the view's place note; the default), or
//       with --rule eyes the middle between its two eye bumps; the camera the page would make from it
//       (the tree's own seam, eyesLookingAt and viewHeightDegrees), and where points of the animal fall in the frame;
//   (c) rays from the camera to the animal's eyes, nose and tail root, tried against three kinds of solids.
// Nothing is drawn, no page is opened, nothing is built and no file of the tree is written: the one file it
// writes goes into --out. Every number comes from config/showcase.json, world/layout.json and the built files
// under public/ through the tree's own code. The two names it reads by a pattern are said where they are read.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runnerImport } from 'vite';

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
const root = resolve(flag('root') ?? '.');
const viewId = flag('view');
const out = resolve(flag('out') ?? '.');
const asked = (flag('ticks') ?? '').split(',').filter((t) => t !== '').map(Number);
const rule = flag('rule') ?? 'middle';
// Round 1 of the alligator (n4241 c): the animal tried at other places on its line at the view's own tick, the camera the view's of today.
const alongs = (flag('along') ?? '').split(',').filter((t) => t !== '').map(Number);
const lightAt = flag('light') ? flag('light').split(',').map(Number) : null;
if (!viewId) throw new Error('Give --view <a view of config/showcase.json>.');
if (rule !== 'middle' && rule !== 'eyes') throw new Error('--rule is middle or eyes.');
if (!asked.length || asked.some((t) => !Number.isInteger(t) || t < 0)) throw new Error('Give --ticks <whole numbers, in the order they are to be tried>.');

const load = async (file) => (await runnerImport(resolve(root, file), { root, configFile: false })).module;
const walk = await load('src/walk/state.ts');
const { readWalkSources } = await load('src/walk/sources-node.ts');
const { gatherSystems } = await load('src/walk/systems.ts');
const geometry = await load('src/walk/geometry.ts');
const rig = await load('src/creatures/alligator/rig.ts');
const { skinOf } = await load('src/creatures/alligator/skin.ts');
const { posedSkin, readSkin } = await load('src/creatures/alligator/touch.ts');
const { modelFile } = await load('src/creatures/alligator/draw.ts');
const { add, sub, dot, turned } = await load('src/creatures/math.ts');
const { eyesLookingAt } = await load('src/core/view-camera.ts');
const { viewHeightDegrees } = await load('src/core/renderer.ts');
const { viewCameras } = await load('src/build/view-cameras.ts');
const gathered = await load('src/capture/world.ts');
const body = JSON.parse(readFileSync(resolve(root, 'src/creatures/alligator/body.json'), 'utf8'));

const sources = readWalkSources(root);
const config = sources.config;
const layout = sources.layout;
const view = config.views[viewId];
if (!view || !view.state || !view.place) throw new Error(`The config has no view "${viewId}" with a state and a place.`);
const byPath = (path) => path.split('.').reduce((at, key) => at[key], config);
const fovWideDeg = byPath(view.fovDegrees);
const format = byPath(view.format);
const aspect = format.width / format.height;
const fovHighDeg = viewHeightDegrees(fovWideDeg, aspect);
const tanWide = Math.tan((fovWideDeg * Math.PI) / 360);
const tanHigh = Math.tan((fovHighDeg * Math.PI) / 360);

const world = walk.makeWorld(sources, gatherSystems());
const n = rig.alligatorNumbers(world);
const cameras = viewCameras(config, layout);
// The picture of a still beside no picture whose view names a place, as the seam makes it (src/capture/walked.ts,
// `picture`, with `leave.stood` and `leave.shows`): a walker stands at the place on the floor under it, his eyes
// at the config's eye height over it; each folder that knows how hands in its part as it is on him (`stand`), and
// the folder of the view's own unit its part held up (`heldUp`); then every folder draws its list. The seam's
// own file is not loaded here: in node it asks for the page's font reader, which the runner does not take.
const drawings = gathered.gatherDrawings();
const handsSlots = gathered.gatherHandsSlots();
const folders = gathered.gatherFolders();
const units = Object.keys(config.units);
const seam = {
  picture(state, leave) {
    const stood = leave.stood;
    const under = walk.floorAt({ floors: [...world.ground.floors, ...walk.movingOf(world, state).flatMap((m) => m.moving.floors)] }, stood.x, stood.z);
    if (under === null) throw new Error(`No floor lies under the place (x ${stood.x}, z ${stood.z}) at tick ${state.tick}.`);
    const slots = { ...state.slots };
    for (const d of drawings) { if (typeof d.stand !== 'function') continue; const there = d.stand(state.slots[d.slot], world, stood); if (there !== null) slots[d.slot] = there; }
    if (leave.shows !== undefined) for (const d of drawings) { if (typeof d.heldUp !== 'function' || folders[d.slot] !== leave.shows) continue; slots[d.slot] = d.heldUp(slots[d.slot], state.tick, world); }
    return { things: gathered.drawEach(drawings, slots, state.tick, world, units).flatMap((each) => each.list.map((thing) => ({ slot: each.slot, thing }))), eyes: { p: [stood.x, under + config.walk.eyeHeightM, stood.z] }, stoodAt: [stood.x, under, stood.z] };
  },
};
const place = cameras.places[viewId];
const shows = cameras.ownUnits?.[viewId] ?? null;

// The area of the pass, the walker's stop there and the deck, from world/layout.json (as alligator-pass.mjs reads them).
const area = layout.areas.find((a) => a.id === n.beats.pass.area);
const stop = area.path[area.path.length - 1].p;
const waterY = area.water_level_y;
const rad = (deg) => (deg * Math.PI) / 180;
const local = (centre, turnDeg, p) => { const t = rad(turnDeg ?? 0); const dx = p[0] - centre[0]; const dz = p[2] - centre[2]; return [dx * Math.cos(t) - dz * Math.sin(t), p[1] - centre[1], dx * Math.sin(t) + dz * Math.cos(t)]; };
const deckOf = area.solids.filter((s) => { if (s.shape !== 'box') return false; const l = local(s.centre, s.turn_y_deg, stop); return Math.abs(l[0]) <= s.size[0] / 2 && Math.abs(l[2]) <= s.size[2] / 2 && Math.abs(l[1] - s.size[1] / 2) < 1e-9; });
if (deckOf.length !== 1) throw new Error(`${deckOf.length} solids of area ${area.id} carry the stop on their top; the deck is the one.`);
const deck = deckOf[0];

// ---- Solids of three kinds, and a ray (a straight stretch from a to b) against each.
/** Where along a to b (0 to 1) the stretch enters a box that is turned about y, or null. */
function cutBox(centre, size, turnDeg, a, b) {
  const la = local(centre, turnDeg, a);
  const lb = local(centre, turnDeg, b);
  let enters = 0;
  let leaves = 1;
  for (let i = 0; i < 3; i += 1) {
    const by = lb[i] - la[i];
    const half = size[i] / 2;
    if (Math.abs(by) < Number.EPSILON) { if (Math.abs(la[i]) > half) return null; continue; }
    const one = (-half - la[i]) / by;
    const other = (half - la[i]) / by;
    enters = Math.max(enters, Math.min(one, other));
    leaves = Math.min(leaves, Math.max(one, other));
    if (enters > leaves) return null;
  }
  return enters;
}
/** The same for an upright round thing: across it in plan, then its height. */
function cutRound(centre, radiusM, heightM, a, b) {
  const ax = a[0] - centre[0]; const az = a[2] - centre[2];
  const dx = b[0] - a[0]; const dz = b[2] - a[2];
  const qa = dx * dx + dz * dz;
  const qb = 2 * (ax * dx + az * dz);
  const qc = ax * ax + az * az - radiusM * radiusM;
  const disc = qb * qb - 4 * qa * qc;
  let enters = 0;
  let leaves = 1;
  if (qa === 0) { if (qc > 0) return null; } else { if (disc < 0) return null; enters = Math.max(0, (-qb - Math.sqrt(disc)) / (2 * qa)); leaves = Math.min(1, (-qb + Math.sqrt(disc)) / (2 * qa)); if (enters > leaves) return null; }
  const ay = a[1] - centre[1]; const dy = b[1] - a[1];
  if (Math.abs(dy) < Number.EPSILON) return Math.abs(ay) <= heightM / 2 ? enters : null;
  const one = (-heightM / 2 - ay) / dy; const other = (heightM / 2 - ay) / dy;
  enters = Math.max(enters, Math.min(one, other));
  leaves = Math.min(leaves, Math.max(one, other));
  return enters <= leaves ? enters : null;
}
/** How far a point is from a box turned about y, and from an upright round thing: 0 inside. */
const fromBox = (centre, size, turnDeg, p) => { const l = local(centre, turnDeg, p); return Math.hypot(...l.map((v, i) => Math.max(0, Math.abs(v) - size[i] / 2))); };
const fromRound = (centre, radiusM, heightM, p) => Math.hypot(Math.max(0, Math.hypot(p[0] - centre[0], p[2] - centre[2]) - radiusM), Math.max(0, Math.abs(p[1] - centre[1]) - heightM / 2));

// Kind 1: the solids of world/layout.json, every area. A box with its turn about y; a cylinder whose axis is y,
// as wide as its size[0] and as high as its size[1] (as tests/creatures/alligator-judged.test.ts, `between`, reads
// them). A cylinder on another axis is tried as nothing and named if it lies near a ray.
const layoutSolids = layout.areas.flatMap((a) => a.solids.filter((s) => s.size !== undefined).map((s) => ({ overWater: !(s.centre[1] + s.size[1] / 2 <= a.water_level_y), area: a.id, name: s.name, kind: s.kind ?? null, moves: !!s.moves, shape: s.shape, axis: s.axis ?? null, centre: s.centre, size: s.size, turnDeg: s.turn_y_deg ?? 0 })));
const upright = (s) => s.shape === 'cylinder' && s.axis === 'y';
const cutLayout = (s, a, b) => (s.shape === 'box' ? cutBox(s.centre, s.size, s.turnDeg, a, b) : upright(s) ? cutRound(s.centre, s.size[0] / 2, s.size[1], a, b) : null);
const fromLayout = (s, p) => (s.shape === 'box' ? fromBox(s.centre, s.size, s.turnDeg, p) : fromRound(s.centre, Math.max(s.size[0], s.size[2]) / 2, s.size[1], p));

// A solid of the layout whose top is no higher than its area's water (the water itself, a bed) is told apart:
// the stills' own test leaves those out of what can hide (tests/creatures/alligator-judged.test.ts, `hides`).
// A ray that meets one ends at a point under the water's face; no solid stands before that point by it.
//
// Kind 2: what the walk stops the walker with and stands him on (the world's `ground`: floors, solids, ceilings),
// and the shapes that move at the tick (movingOf). These are not drawn; they are tried so that nothing the walk
// knows of is left out. The moving shapes of the hands' own slots are left out and named: they ride on the walker
// of the state, and the still is of a walker who stands turned to the look point.
const cutShape = (shape, a, b) => (shape.kind === 'box' ? cutBox(shape.centre, shape.size, shape.turnYDeg, a, b) : shape.kind === 'round' ? cutRound(shape.centre, shape.radiusM, shape.heightM, a, b) : undefined);
const groundAt = (state) => [
  ...world.ground.floors.map((f) => ({ of: 'floor', id: f.id, shape: f.shape })),
  ...world.ground.solids.map((f) => ({ of: 'solid', id: f.id, shape: f.shape })),
  ...world.ground.ceilings.map((f) => ({ of: 'ceiling', id: f.id, shape: f.shape })),
  ...walk.movingOf(world, state).filter((m) => !handsSlots.includes(m.system)).flatMap((m) => [...m.moving.shapes.map((s) => ({ of: `moving shape of ${m.system ?? m.slot ?? m.id ?? 'a system'}`, id: s.id ?? s.name ?? null, shape: s.shape })), ...m.moving.floors.map((s) => ({ of: `moving floor of ${m.system ?? m.slot ?? m.id ?? 'a system'}`, id: s.id ?? null, shape: s.shape }))]),
];

// Kind 3: the triangles of the built files the picture of the view draws at the tick (the seam's own list, at
// the view's tier). A file is read as a binary glTF: every node of its scene with its place, every mesh as
// triangles. A thing that names one node draws that node alone at its own origin (src/core/models.ts, shapesOf).
// A thing whose bones are set (a skin) is not tried: it is named, with how near its pose point lies to a ray.
const IDENT = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c += 1) for (let r = 0; r < 4; r += 1) for (let k = 0; k < 4; k += 1) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const fromTRS = (t = [0, 0, 0], q = [0, 0, 0, 1], s = [1, 1, 1]) => {
  const [x, y, z, w] = q;
  return [(1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0, 2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0, 2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0, t[0], t[1], t[2], 1];
};
const apply = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
const SIZES = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 };
/** The triangles of a binary glTF in the file's own frame (nine numbers each), the whole file or one node alone. */
function trianglesOf(file, nodeName) {
  const bytes = readFileSync(resolve(root, file));
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error(`${file} is no binary glTF.`);
  const textLong = dv.getUint32(12, true);
  const doc = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + textLong)));
  const binAt = 20 + textLong + 8;
  const read = (index) => {
    const acc = doc.accessors[index];
    const held = doc.bufferViews[acc.bufferView];
    const wide = { SCALAR: 1, VEC3: 3 }[acc.type];
    const size = SIZES[acc.componentType];
    if (!wide || !size || acc.sparse) throw new Error(`${file}: a row of numbers of a kind this does not read (accessor ${index}).`);
    const from = binAt + (held.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const stride = held.byteStride ?? size * wide;
    const got = new Float64Array(acc.count * wide);
    for (let i = 0; i < acc.count; i += 1) for (let c = 0; c < wide; c += 1) { const at = from + i * stride + c * size; got[i * wide + c] = acc.componentType === 5126 ? dv.getFloat32(at, true) : acc.componentType === 5125 ? dv.getUint32(at, true) : acc.componentType === 5123 ? dv.getUint16(at, true) : dv.getUint8(at); }
    return got;
  };
  const nodes = doc.nodes ?? [];
  const own = (node) => (node.matrix ? node.matrix : fromTRS(node.translation, node.rotation, node.scale));
  const tris = [];
  let skinned = false;
  const walkNode = (index, over, alone) => {
    const node = nodes[index];
    const m = alone ? over : mul(over, own(node));
    if (node.skin !== undefined) skinned = true;
    if (node.mesh !== undefined) for (const prim of doc.meshes[node.mesh].primitives) {
      if ((prim.mode ?? 4) !== 4) throw new Error(`${file}: a mesh that is not of triangles.`);
      const at = read(prim.attributes.POSITION);
      const order = prim.indices === undefined ? null : read(prim.indices);
      const count = order ? order.length : at.length / 3;
      for (let i = 0; i < count; i += 1) { const k = order ? order[i] : i; tris.push(...apply(m, [at[k * 3], at[k * 3 + 1], at[k * 3 + 2]])); }
    }
    for (const child of node.children ?? []) walkNode(child, m, false);
  };
  if (nodeName === undefined) for (const top of doc.scenes[doc.scene ?? 0].nodes) walkNode(top, IDENT, false);
  else { const index = nodes.findIndex((node) => node.name === nodeName); if (index < 0) return { tris: new Float64Array(0), skinned: false, missing: true }; walkNode(index, IDENT, true); }
  return { tris: Float64Array.from(tris), skinned };
}
/** A tree of boxes over triangles, split at the middle of the longest side; leaves of eight or fewer. */
function treeOf(tris) {
  const count = tris.length / 9;
  const ids = Array.from({ length: count }, (_, i) => i);
  const mid = (i, axis) => (tris[i * 9 + axis] + tris[i * 9 + 3 + axis] + tris[i * 9 + 6 + axis]) / 3;
  const build = (from, to) => {
    const lo = [Infinity, Infinity, Infinity];
    const hi = [-Infinity, -Infinity, -Infinity];
    for (let k = from; k < to; k += 1) for (let v = 0; v < 9; v += 1) { const x = tris[ids[k] * 9 + v]; if (x < lo[v % 3]) lo[v % 3] = x; if (x > hi[v % 3]) hi[v % 3] = x; }
    if (to - from <= 8) return { lo, hi, from, to };
    const axis = [0, 1, 2].reduce((best, i) => (hi[i] - lo[i] > hi[best] - lo[best] ? i : best), 0);
    const part = ids.slice(from, to).sort((p, q) => mid(p, axis) - mid(q, axis));
    for (let k = from; k < to; k += 1) ids[k] = part[k - from];
    const half = (from + to) >> 1;
    return { lo, hi, a: build(from, half), b: build(half, to) };
  };
  return { tris, ids, top: count ? build(0, count) : null };
}
const EDGE = 1e-7;
/** Where along a to b (0 to 1, the ends left out) the stretch first meets a triangle of the tree, or null. */
function cutTree(tree, a, b) {
  if (!tree.top) return null;
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  let best = null;
  const meets = (box) => { let enters = 0; let leaves = 1; for (let i = 0; i < 3; i += 1) { if (Math.abs(d[i]) < Number.EPSILON) { if (a[i] < box.lo[i] || a[i] > box.hi[i]) return false; continue; } const one = (box.lo[i] - a[i]) / d[i]; const other = (box.hi[i] - a[i]) / d[i]; enters = Math.max(enters, Math.min(one, other)); leaves = Math.min(leaves, Math.max(one, other)); if (enters > leaves) return false; } return best === null || enters < best; };
  const visit = (box) => {
    if (!meets(box)) return;
    if (box.a) { visit(box.a); visit(box.b); return; }
    for (let k = box.from; k < box.to; k += 1) {
      const o = tree.ids[k] * 9; const t = tree.tris;
      const e1 = [t[o + 3] - t[o], t[o + 4] - t[o + 1], t[o + 5] - t[o + 2]];
      const e2 = [t[o + 6] - t[o], t[o + 7] - t[o + 1], t[o + 8] - t[o + 2]];
      const p = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]];
      const det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2];
      if (Math.abs(det) < 1e-18) continue;
      const s = [a[0] - t[o], a[1] - t[o + 1], a[2] - t[o + 2]];
      const u = (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) / det;
      if (u < 0 || u > 1) continue;
      const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]];
      const v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det;
      if (v < 0 || u + v > 1) continue;
      const at = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det;
      if (at > EDGE && at < 1 - EDGE && (best === null || at < best)) best = at;
    }
  };
  visit(tree.top);
  return best;
}
const trees = new Map();
const treeFor = (file, node) => { const key = `${file}\u0000${node ?? ''}`; if (!trees.has(key)) { const got = trianglesOf(file, node); trees.set(key, { ...treeOf(got.tris), skinned: got.skinned, missing: !!got.missing }); } return trees.get(key); };
const backOf = (q) => [-q[0], -q[1], -q[2], q[3]];
const intoThing = (thing, p) => turned(backOf(thing.pose.q), sub(p, thing.pose.p));

// ---- The run: the preset, the config's seed, no inputs.
const cm = (v) => Math.round(v * 100) / 100 + 0;
const everyTick = args.includes('--headings');
const wanted = everyTick ? Array.from({ length: Math.max(...asked, view.state.tick) + 1 }, (_, i) => i) : [...new Set([...asked, view.state.tick])];
const states = new Map();
let state = walk.makeState(world, config.seed, view.state.preset);
if (wanted.includes(state.tick)) states.set(state.tick, state);
while (state.tick < Math.max(...wanted)) { state = walk.stepState(world, state, walk.stillInputs(world)).state; if (wanted.includes(state.tick)) states.set(state.tick, state); }

const skin = readSkin(new Uint8Array(readFileSync(resolve(root, modelFile(world)))));
// The points of the eyes in the skin: the points of the mesh part whose material the record names with "eye" in
// its name (a pattern, said here), in the order the file holds its mesh parts; left and right by the side of the
// file's frame they rest on.
const skinDoc = (() => { const bytes = readFileSync(resolve(root, modelFile(world))); const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); return JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + dv.getUint32(12, true)))); })();
const eyeMaterial = body.material.filter((name) => /eye/.test(name));
if (eyeMaterial.length !== 1) throw new Error('The record of the body names not one material of the eyes.');
let before = 0;
const eyeRows = [];
for (const mesh of skinDoc.meshes) for (const prim of mesh.primitives) { const count = skinDoc.accessors[prim.attributes.POSITION].count; if (skinDoc.materials[prim.material].name === eyeMaterial[0]) for (let i = 0; i < count; i += 1) eyeRows.push(before + i); before += count; }
if (before !== skin.points.length || !eyeRows.length) throw new Error('The skin read by the tree does not hold the file\'s mesh parts in the file\'s order.');
// The root of the tail in the skin: the joint at which the first bone begins whose name the record starts with "tail" (a pattern, said here).
const tailJoint = body.spine.findIndex((bone) => /^tail/.test(bone.name));
if (tailJoint < 0) throw new Error('The record of the body names no bone of the tail.');

const tier = view.tier;
// The parts of the skin along the body, by where a point rests in the file's frame: the head (the first bone of
// the spine), the trunk, and the tail (from the joint of the tail's root back).
const restJoint = body.spine.reduce((list, bone) => [...list, list[list.length - 1] + bone.lengthM], [body.nose[2]]);
const regionOf = (i) => (skin.points[i][2] < restJoint[1] ? 'head' : skin.points[i][2] < restJoint[tailJoint] ? 'trunk' : 'tail');
const eyeRow = new Set(eyeRows);
// The triangles of the skin, as rows of three places in the skin's list of points (the file's mesh parts in the file's order).
const skinTris = (() => {
  const bytes = readFileSync(resolve(root, modelFile(world))); const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const textLong = dv.getUint32(12, true); const binAt = 20 + textLong + 8; const list = []; let base = 0;
  for (const mesh of skinDoc.meshes) for (const prim of mesh.primitives) {
    const count = skinDoc.accessors[prim.attributes.POSITION].count; const acc = skinDoc.accessors[prim.indices]; const held = skinDoc.bufferViews[acc.bufferView];
    const size = SIZES[acc.componentType]; const from = binAt + (held.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    for (let i = 0; i < acc.count; i += 1) list.push(base + (size === 4 ? dv.getUint32(from + i * 4, true) : size === 2 ? dv.getUint16(from + i * 2, true) : dv.getUint8(from + i)));
    base += count;
  }
  return list;
})();
const KINDS = ['scene', 'carried', 'water', 'ground'];

function at(tick, lookAtGiven, whole = true, alongGiven = undefined) {
  const st = states.get(tick);
  const slot = walk.slotOf(st, rig.ALLIGATOR);
  const a = alongGiven === undefined ? slot.animals[0] : { ...slot.animals[0], alongM: alongGiven };
  const line = n.lines[a.line];
  const on = rig.onLine(line, a.alongM - n.size[2] / 2);
  const middle = [on.p[0], on.p[1] + n.liftM - a.deepM, on.p[2]];
  const bumpsMid = rig.eyesOf(a, n).map((b) => b.p).reduce((sum, p) => add(sum, p), [0, 0, 0]).map((v) => v / 2);
  const fitted = (rule === 'eyes' ? bumpsMid : middle).map(cm);
  const lookAt = lookAtGiven ?? fitted;

  // (b) The camera, as src/capture/interface.ts makes it for a view with a place: a walker stands at the place
  // (here the state's own walker's feet), turned in plan to the look point; the picture's eyes are his; the camera
  // stands at them and looks at the point.
  const feet = st.walker.feet;
  const [x, z] = place.at ?? [feet[0], feet[2]];
  const stood = { x, z, yawDeg: geometry.headingOf(lookAt[0] - x, lookAt[2] - z) };
  const picture = seam.picture(st, { stood, ...(shows !== null ? { shows } : {}) });
  const eye = picture.eyes.p;
  const pose = eyesLookingAt(eye, lookAt);
  const right = turned(pose.q, [1, 0, 0]);
  const up = turned(pose.q, [0, 1, 0]);
  const back = turned(pose.q, [0, 0, 1]);
  const inFrame = (p) => { const to = sub(p, eye); const ahead = -dot(to, back); const u = (dot(to, right) / (ahead * tanWide) + 1) / 2; const v = (1 - dot(to, up) / (ahead * tanHigh)) / 2; return { p, aheadM: ahead, fromEyeM: Math.hypot(...to), acrossWidth01: u, downHeight01: v, inFrame: ahead > 0 && u >= 0 && u <= 1 && v >= 0 && v <= 1 }; };

  // The animal: the rig's points, and the skin as the page draws it.
  const pieces = rig.piecesOf(a, n);
  const bumps = rig.eyesOf(a, n);
  const nose = rig.noseOf(a, n);
  const posed = skinOf(a, n, body);
  const inWorld = (p) => add(posed.pose.p, turned(posed.pose.q, p));
  const points = posedSkin(skin, posed.bones).map(inWorld);
  const joints = posed.joints.map(inWorld);
  const drawn = picture.things.find((t) => t.thing.is === 'model' && t.thing.unit === view.unit && t.thing.file === modelFile(world));
  const eyeSide = (side) => eyeRows.filter((i) => Math.sign(skin.points[i][0]) === side).map((i) => points[i]);
  const mean = (list) => list.reduce((sum, p) => add(sum, p), [0, 0, 0]).map((v) => v / list.length);
  const highest = (list) => list.reduce((best, p) => (p[1] > best[1] ? p : best), list[0]);
  const sideName = ['on the file\'s -x side', 'on the file\'s +x side'];
  const sides = [-1, 1].map((side) => eyeSide(side));
  const tailRoot = joints[tailJoint];
  const targets = [
    ...bumps.flatMap((b, i) => [{ group: 'eyes', name: `the rig's eye bump ${i + 1}, its middle`, p: b.p }, { group: 'eyes', name: `the rig's eye bump ${i + 1}, its top`, p: add(b.p, [0, b.size[1] / 2, 0]) }]),
    ...sides.flatMap((list, i) => [{ group: 'eyes', name: `the skin's eye ${sideName[i]}, the mean of its ${list.length} points`, p: mean(list) }, { group: 'eyes', name: `the skin's eye ${sideName[i]}, its highest point`, p: highest(list) }]),
    { group: 'nose', name: "the rig's nose point (on its line, at the body's middle height)", p: nose },
    { group: 'nose', name: "the top of the rig's first piece over the nose point", p: add(nose, [0, n.size[1] / 2, 0]) },
    { group: 'nose', name: "the skin's first joint (the nose)", p: joints[0] },
    { group: 'tail root', name: `the skin's joint at which bone ${body.spine[tailJoint].name} begins`, p: tailRoot },
    { group: 'tail root', name: "the top of the rig's body over that joint", p: [tailRoot[0], pieces[0].p[1] + n.size[1] / 2, tailRoot[2]] },
    { group: 'beside', name: "the rig's middle (the look point's rule)", p: middle },
    { group: 'beside', name: "the skin's last joint (the tip of the tail)", p: joints[joints.length - 1] },
  ];

  // (c) The rays. What can cut one, in four kinds:
  //   scene    a solid of the layout that stands over its area's water, or a triangle of a built file of a place;
  //   carried  a triangle of a built file that the hands' folder hands in (what is on the walker, and what of it lies in the world);
  //   water    a solid of the layout at or under its area's water (the water itself, a bed): the point lies under the water's face;
  //   ground   a shape of the walk's ground or one that moves at the tick: not drawn.
  const ground = groundAt(st);
  const models = picture.things.filter((t) => t.thing.is === 'model' && t !== drawn && !t.thing.bones);
  const fileOf = (t) => t.files?.[tier] ?? t.file;
  const skinned = picture.things.filter((t) => t.thing.is === 'model' && t !== drawn && t.thing.bones).map((t) => ({ slot: t.slot, part: t.thing.part, file: fileOf(t.thing), pose: t.thing.pose.p, inFrame: inFrame(t.thing.pose.p) }));
  const others = picture.things.filter((t) => t.thing.is !== 'model').map((t) => ({ slot: t.slot, is: t.thing.is, part: t.thing.part ?? null, shape: t.thing.shape?.kind ?? null }));
  const tried = {
    layoutOverWater: layoutSolids.filter((s) => s.overWater && (s.shape === 'box' || upright(s))).length, layoutAtOrUnderWater: layoutSolids.filter((s) => !s.overWater && (s.shape === 'box' || upright(s))).length,
    layoutNotTried: layoutSolids.filter((s) => s.shape !== 'box' && !upright(s)).map((s) => ({ name: s.name, area: s.area, axis: s.axis, fromEyeM: Math.hypot(...sub(s.centre, eye)) })),
    ground: ground.length, groundOfAKindNotRead: ground.filter((g) => g.shape.kind !== 'box' && g.shape.kind !== 'round').map((g) => `${g.of} ${g.id}`),
    movingLeftOut: walk.movingOf(world, st).filter((m) => handsSlots.includes(m.system)).map((m) => `${m.system}: ${m.moving.shapes.length} shapes`),
    placeModels: models.filter((t) => !handsSlots.includes(t.slot)).length, carriedModels: models.filter((t) => handsSlots.includes(t.slot)).map((t) => t.thing.part),
    files: new Set(models.map((t) => fileOf(t.thing))).size,
  };
  /** Every cut of a ray, the nearest to the eye first. */
  const ray = (target) => {
    const lengthM = Math.hypot(...sub(target, eye));
    const cuts = [];
    for (const s of layoutSolids) { const hit = cutLayout(s, eye, target); if (hit !== null && hit < 1 - EDGE) cuts.push({ kind: s.overWater ? 'scene' : 'water', name: `world/layout.json: ${s.name} (area ${s.area}${s.moves ? ', moves' : ''})`, atM: hit * lengthM }); }
    for (const g of ground) { const hit = cutShape(g.shape, eye, target); if (hit !== null && hit !== undefined && hit < 1 - EDGE) cuts.push({ kind: 'ground', name: `${g.of} ${g.id}`, atM: hit * lengthM }); }
    for (const t of models) {
      const tree = treeFor(fileOf(t.thing), t.thing.node);
      const hit = cutTree(tree, intoThing(t.thing, eye), intoThing(t.thing, target));
      if (hit !== null) cuts.push({ kind: handsSlots.includes(t.slot) ? 'carried' : 'scene', name: `${t.thing.part}${t.thing.piece ? ` (${t.thing.piece})` : ''}: ${fileOf(t.thing)}`, atM: hit * lengthM });
    }
    return { lengthM, cuts: cuts.sort((p, q) => p.atM - q.atM) };
  };
  // How near a ray comes to the solids of the layout: read at 2,001 points along it.
  const STEPS = 2000;
  const near = (target, s) => { let least = Infinity; let where = 0; for (let k = 0; k <= STEPS; k += 1) { const p = [0, 1, 2].map((i) => eye[i] + ((target[i] - eye[i]) * k) / STEPS); const d = fromLayout(s, p); if (d < least) { least = d; where = k / STEPS; } } return { leastM: least, atM: where * Math.hypot(...sub(target, eye)) }; };
  const ofTheArea = layoutSolids.filter((s) => s.area === area.id && s.overWater);
  const rays = targets.map((t) => ({ group: t.group, name: t.name, ...inFrame(t.p), overWaterM: t.p[1] - waterY, ...ray(t.p), nearDeck: near(t.p, { ...deck, turnDeg: deck.turn_y_deg ?? 0 }), nearestOfTheArea: ofTheArea.map((s) => ({ name: s.name, ...near(t.p, s) })).sort((p, q) => p.leastM - q.leastM).slice(0, 4), skinnedPosePointsFromRayM: skinned.map((sk) => { const d = sub(t.p, eye); const k = Math.min(1, Math.max(0, dot(sub(sk.pose, eye), d) / dot(d, d))); return { part: sk.part, m: Math.hypot(...sub(sk.pose, add(eye, d.map((v) => v * k)))) }; }) }));
  // The rays tried on what must cut one: from the camera straight down to a point as far under the walker's feet as his eyes are over them.
  const through = ray([eye[0], 2 * st.walker.feet[1] - eye[1], eye[2]]);
  const groups = ['eyes', 'nose', 'tail root'];
  const clearBy = (kinds) => Object.fromEntries(groups.map((g) => [g, rays.filter((r) => r.group === g).every((r) => r.cuts.every((c) => !kinds.includes(c.kind)))]));
  const clearOfScene = clearBy(['scene']);
  const clearOfSceneAndCarried = clearBy(['scene', 'carried']);

  // What the carried things cover of the frame: the corners of each one's triangles that lie before the camera.
  const carried = models.filter((t) => handsSlots.includes(t.slot)).map((t) => {
    const tree = treeFor(fileOf(t.thing), t.thing.node);
    let lo = [Infinity, Infinity]; let hi = [-Infinity, -Infinity]; let ahead = 0; let inside = 0; let least = Infinity;
    for (let k = 0; k < tree.tris.length; k += 3) { const w = add(t.thing.pose.p, turned(t.thing.pose.q, [tree.tris[k], tree.tris[k + 1], tree.tris[k + 2]])); const f = inFrame(w); if (f.aheadM <= 0) continue; ahead += 1; if (f.inFrame) inside += 1; least = Math.min(least, f.fromEyeM); lo = [Math.min(lo[0], f.acrossWidth01), Math.min(lo[1], f.downHeight01)]; hi = [Math.max(hi[0], f.acrossWidth01), Math.max(hi[1], f.downHeight01)]; }
    return { part: t.thing.part, file: fileOf(t.thing), pose: t.thing.pose.p, corners: tree.tris.length / 3, cornersBefore: ahead, cornersInFrame: inside, nearestFromEyeM: ahead ? least : null, acrossWidth01: ahead ? [lo[0], hi[0]] : null, downHeight01: ahead ? [lo[1], hi[1]] : null };
  });

  // The whole skin: each of its points in the frame, and by a ray.
  // Round 1: how the head stands to the walker, and what of each eye his eye can see past the animal's own skin.
  const headingAt = rig.onLine(line, a.alongM - n.size[2] / n.widths01.length * 1.5).yawDeg;
  const ahead2 = sub(nose, pieces[1].p); const toEye2 = sub(eye, pieces[1].p);
  const awayDeg = (Math.acos((ahead2[0] * toEye2[0] + ahead2[2] * toEye2[2]) / (Math.hypot(ahead2[0], ahead2[2]) * Math.hypot(toEye2[0], toEye2[2]))) * 180) / Math.PI;
  const own = new Float64Array(skinTris.length * 3); skinTris.forEach((k, i) => { own[i * 3] = points[k][0]; own[i * 3 + 1] = points[k][1]; own[i * 3 + 2] = points[k][2]; });
  const ownTree = treeOf(own);
  const eyesSeen = sides.map((list, i) => {
    const centre = mean(list); const radiusM = Math.max(...list.map((p) => Math.hypot(...sub(p, centre))));
    const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
    const toCam = unit(sub(eye, centre)); const toLight = lightAt ? unit(sub(lightAt, centre)) : null; const half = toLight ? unit(add(toCam, toLight)) : toCam;
    let facing = 0; let seen = 0; let dry = 0; let best = -1; let bestSeen = -1; let lo = [Infinity, Infinity]; let hi = [-Infinity, -Infinity];
    for (const p of list) {
      const out = unit(sub(p, centre)); const cosCam = dot(out, toCam); const cosHalf = dot(out, half);
      if (p[1] > waterY) dry += 1;
      if (cosCam > 0) facing += 1;
      if (cosHalf > best) best = cosHalf;
      // seen: over the water, turned to his eye, and the stretch from his eye to a point a hair outside the ball cut by nothing of its own skin
      const justOut = add(p, out.map((x) => x * 0.002));
      const clear = cosCam > 0 && p[1] > waterY && cutTree(ownTree, eye, justOut) === null;
      if (clear) { seen += 1; if (cosHalf > bestSeen) bestSeen = cosHalf; const f = inFrame(p); lo = [Math.min(lo[0], f.acrossWidth01), Math.min(lo[1], f.downHeight01)]; hi = [Math.max(hi[0], f.acrossWidth01), Math.max(hi[1], f.downHeight01)]; }
    }
    return { side: sideName[i], points: list.length, radiusM, fromEyeM: Math.hypot(...sub(centre, eye)), fromLightM: lightAt ? Math.hypot(...sub(centre, lightAt)) : null, overWater: dry, turnedToHisEye: facing, seenPastItsOwnSkin: seen, seenAcross01: seen ? [lo[0], hi[0]] : null, seenDown01: seen ? [lo[1], hi[1]] : null,
      mirrorOffDeg: (Math.acos(Math.min(1, best)) * 180) / Math.PI, mirrorOffSeenDeg: bestSeen < 0 ? null : (Math.acos(Math.min(1, bestSeen)) * 180) / Math.PI };
  });
  // Round 1: how low it rides (the skin's points and its triangles over the water, by part), and from where an eye can be seen at all.
  let rides = null; let eyeFromAnywhere = null;
  if (alongGiven === undefined && tick === view.state.tick) {
    const areaOf3 = (p, q, r) => { const u = sub(q, p); const v = sub(r, p); return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; };
    const parts = { head: { points: 0, over: 0, highestOverM: -Infinity, areaM2: 0, areaOverM2: 0 }, trunk: { points: 0, over: 0, highestOverM: -Infinity, areaM2: 0, areaOverM2: 0 }, tail: { points: 0, over: 0, highestOverM: -Infinity, areaM2: 0, areaOverM2: 0 } };
    points.forEach((p, i) => { const r = parts[regionOf(i)]; r.points += 1; if (p[1] > waterY) r.over += 1; r.highestOverM = Math.max(r.highestOverM, p[1] - waterY); });
    for (let k = 0; k < skinTris.length; k += 3) { const [i, j, l] = [skinTris[k], skinTris[k + 1], skinTris[k + 2]]; const r = parts[regionOf(i)]; const ar = areaOf3(points[i], points[j], points[l]); r.areaM2 += ar; if (points[i][1] > waterY && points[j][1] > waterY && points[l][1] > waterY) r.areaOverM2 += ar; }
    rides = parts;
    eyeFromAnywhere = sides.map((list, i) => {
      const centre = mean(list); let best = { seen: -1 };
      for (let up = 0; up <= 80; up += 10) for (let round = 0; round < 360; round += 15) {
        const d = [Math.cos((up * Math.PI) / 180) * Math.sin((round * Math.PI) / 180), Math.sin((up * Math.PI) / 180), Math.cos((up * Math.PI) / 180) * Math.cos((round * Math.PI) / 180)];
        const from = add(centre, d.map((x) => x * 3)); let seen = 0;
        for (const p of list) { const l = Math.hypot(...sub(p, centre)); const out = sub(p, centre).map((x) => x / l); if (dot(out, d) > 0 && cutTree(ownTree, from, add(p, out.map((x) => x * 0.002))) === null) seen += 1; }
        if (seen > best.seen) best = { seen, upDeg: up, roundDeg: round, offHeadingDeg: (Math.acos(Math.max(-1, Math.min(1, (d[0] * ahead2[0] + d[2] * ahead2[2]) / Math.hypot(ahead2[0], ahead2[2]) / Math.hypot(d[0], d[2] || 1e-12)))) * 180) / Math.PI };
      }
      return { side: sideName[i], points: list.length, ...best, hisEyeUpDeg: (Math.asin((eye[1] - centre[1]) / Math.hypot(...sub(eye, centre))) * 180) / Math.PI };
    });
  }
  let skinSaid = null;
  if (whole) {
    const seen = points.map((p, i) => { const f = inFrame(p); const cuts = ray(p).cuts; const first = Object.fromEntries(KINDS.map((k) => [k, cuts.find((c) => c.kind === k)?.name ?? null])); return { inFrame: f.inFrame, u: f.acrossWidth01, v: f.downHeight01, dry: p[1] > waterY, eye: eyeRow.has(i), region: regionOf(i), first }; });
    const share = (list) => { const hidden = (kinds) => list.filter((s) => kinds.some((k) => s.first[k] !== null)).length; const by = (kind) => { const names = {}; for (const s of list) if (s.first[kind] !== null) names[s.first[kind]] = (names[s.first[kind]] ?? 0) + 1; return Object.fromEntries(Object.entries(names).sort((p, q) => q[1] - p[1])); }; return { points: list.length, inFrame: list.filter((s) => s.inFrame).length, cutByScene: hidden(['scene']), cutByCarried: hidden(['carried']), cutBySceneOrCarried: hidden(['scene', 'carried']), inFrameAndCutByNeither: list.filter((s) => s.inFrame && s.first.scene === null && s.first.carried === null).length, cutByGround: hidden(['ground']), sceneBy: by('scene'), carriedBy: by('carried'), groundBy: by('ground') }; };
    const span = (list, key) => (list.length ? [Math.min(...list.map((s) => s[key])), Math.max(...list.map((s) => s[key]))] : null);
    const dry = seen.filter((s) => s.dry);
    skinSaid = { whole: share(seen), wholeAcrossWidth01: span(seen, 'u'), wholeDownHeight01: span(seen, 'v'), overTheWater: share(dry), overTheWaterAcrossWidth01: span(dry, 'u'), overTheWaterDownHeight01: span(dry, 'v'), eyesOverTheWater: share(dry.filter((s) => s.eye)), overTheWaterByPart: Object.fromEntries(['head', 'trunk', 'tail'].map((r) => [r, share(dry.filter((s) => s.region === r))])) };
  }
  return {
    tick, seconds: tick * world.tickSeconds,
    walker: { feet, eyes: st.walker.head.p, eyesTurn: st.walker.head.q, table: st.walker.table.at },
    animal: { beat: rig.BEATS[slot.beat], line: a.line, alongM: a.alongM, deepM: a.deepM, shows: rig.shows(a, n), middle, drawnPose: posed.pose.p, drawnPoseInThePicture: drawn ? drawn.thing.pose.p : null, drawnOverRigM: posed.pose.p[1] - middle[1] },
    lookAt: { rule, fittedByTheRule: fitted, used: lookAt, usedIsFitted: JSON.stringify(lookAt) === JSON.stringify(fitted), fittedFromItsPointM: Math.hypot(...sub(fitted, rule === 'eyes' ? bumpsMid : middle)) },
    camera: { stood, stoodAt: picture.stoodAt ?? null, eye, eyeIsTheStatesOwn: JSON.stringify(eye) === JSON.stringify(st.walker.head.p), q: pose.q, lookAtInFrame: inFrame(lookAt), downDeg: (Math.atan2(eye[1] - lookAt[1], Math.hypot(lookAt[0] - eye[0], lookAt[2] - eye[2])) * 180) / Math.PI, toLookAtM: Math.hypot(...sub(lookAt, eye)) },
    rides, eyeFromAnywhere, headsAwayDeg: awayDeg, headingAtHeadDeg: headingAt, eyesSeen, alongGiven: alongGiven ?? null,
    tried, skinned, notModels: others, carried,
    rayStraightDownThroughTheDeck: through,
    rays,
    clearOfScene, clearOfSceneAndCarried, clearScene: groups.every((g) => clearOfScene[g]), clearSceneAndCarried: groups.every((g) => clearOfSceneAndCarried[g]),
    skin: skinSaid,
  };
}

const viewTick = view.state.tick;
const today = at(viewTick, place.look.point);
const todayFitted = at(viewTick, undefined, false);
const tries = asked.map((tick) => at(tick));
const alongTries = alongs.map((m) => at(viewTick, place.look.point, true, m));
const same = (p, q) => JSON.stringify(p) === JSON.stringify(q);
const walkerSame = Object.fromEntries(tries.map((t) => [t.tick, { feetSame: same(t.walker.feet, today.walker.feet), eyesSame: same(t.walker.eyes, today.walker.eyes), eyesTurnSame: same(t.walker.eyesTurn, today.walker.eyesTurn), cameraEyeSame: same(t.camera.eye, today.camera.eye) }]));
const stands = (t) => walkerSame[t.tick].feetSame && walkerSame[t.tick].eyesSame;
const firstClearScene = tries.find((t) => stands(t) && t.clearScene);
const firstClearBoth = tries.find((t) => stands(t) && t.clearSceneAndCarried);
const report = {
  view: viewId, unit: view.unit, preset: view.state.preset, viewTickToday: viewTick, ticksTried: asked, rule, seed: config.seed, tickSeconds: world.tickSeconds,
  frame: { fovKey: view.fovDegrees, fovWideDeg, formatKey: view.format, width: format.width, height: format.height, aspect, fovHighDeg, tier },
  place: { at: place.at, lookAtToday: place.look.point, eyeHeightM: config.walk.eyeHeightM, showsOwnUnit: shows, handsSlots, handsLeftOutOfTheView: cameras.handsLeftOut?.includes(viewId) ?? false },
  area: { id: area.id, stop, waterY, deck: { name: deck.name, centre: deck.centre, size: deck.size, turnYDeg: deck.turn_y_deg ?? 0 }, solids: layoutSolids.filter((s) => s.area === area.id).map((s) => ({ name: s.name, shape: s.shape, centre: s.centre, size: s.size, turnYDeg: s.turnDeg, moves: s.moves, overWater: s.overWater })) },
  animal: { size: n.size, eyeBumpM: n.eyeM, liftM: n.liftM, skinPoints: skin.points.length, eyePoints: eyeRows.length, eyeMaterial: eyeMaterial[0], tailRootBone: body.spine[tailJoint].name, tailRootJoint: tailJoint, modelFile: modelFile(world) },
  walkerSame,
  today, todayFitted: { lookAt: todayFitted.lookAt, fittedIsTheConfigs: same(todayFitted.lookAt.fittedByTheRule, place.look.point) },
  tries, alongTries,
  firstClearOfTheScene: firstClearScene ? firstClearScene.tick : null,
  firstClearOfTheSceneAndTheCarriedThings: firstClearBoth ? firstClearBoth.tick : null,
};
mkdirSync(out, { recursive: true });
writeFileSync(resolve(out, 'alligator-view.json'), `${JSON.stringify(report, null, 1)}\n`);
const f = (v) => v.toFixed(3);
const deg = (v) => (v === null ? 'none' : v.toFixed(1));
console.log(`alligator-view: view ${viewId}, preset ${view.state.preset}; the view's tick today ${viewTick}; tried ${asked.join(', ')}; frame ${format.width} x ${format.height}, ${fovWideDeg} wide, ${fovHighDeg.toFixed(3)} high.`);
for (const t of [today, ...tries]) {
  console.log(`tick ${t.tick}: feet ${JSON.stringify(t.walker.feet)} eyes ${JSON.stringify(t.walker.eyes)}; lookAt used ${JSON.stringify(t.lookAt.used)} (fitted ${JSON.stringify(t.lookAt.fittedByTheRule)}); clear of the scene ${t.clearScene} ${JSON.stringify(t.clearOfScene)}; of the scene and the carried things ${t.clearSceneAndCarried} ${JSON.stringify(t.clearOfSceneAndCarried)}`);
  const o = t.skin.overTheWater;
  console.log(`  skin over the water: ${o.points} points, ${o.inFrame} in the frame, ${o.cutByScene} cut by the scene, ${o.cutByCarried} by a carried thing, ${o.inFrameAndCutByNeither} in the frame and cut by neither; eyes over the water ${t.skin.eyesOverTheWater.inFrameAndCutByNeither}/${t.skin.eyesOverTheWater.points}; scene: ${JSON.stringify(o.sceneBy)}; carried: ${JSON.stringify(o.carriedBy)}`);
  for (const c of t.carried) if (c.cornersInFrame) console.log(`  carried ${c.part}: ${c.cornersInFrame} of ${c.corners} corners in the frame, across ${f(c.acrossWidth01[0])} to ${f(c.acrossWidth01[1])}, down ${f(c.downHeight01[0])} to ${f(c.downHeight01[1])}, nearest ${f(c.nearestFromEyeM)} m`);
  for (const r of t.rays) console.log(`  ${r.group} | ${r.name} | frame ${f(r.acrossWidth01)}, ${f(r.downHeight01)} ${r.inFrame ? 'in' : 'OUT'} | ${f(r.fromEyeM)} m | over water ${f(r.overWaterM)} | deck ${f(r.nearDeck.leastM)} m | cuts ${r.cuts.length}${r.cuts.length ? `: ${r.cuts.map((c) => `[${c.kind}] ${c.name} at ${f(c.atM)} m`).join('; ')}` : ''}`);
}
console.log(`the ray straight down at tick ${today.tick}: ${today.rayStraightDownThroughTheDeck.cuts.map((c) => `[${c.kind}] ${c.name} at ${f(c.atM)} m`).join('; ')}`);
console.log(`rule ${rule}; first clear of the ticks tried, in their order: of the scene ${report.firstClearOfTheScene}; of the scene and the carried things ${report.firstClearOfTheSceneAndTheCarriedThings}`);
// Round 1 (n4246): with --headings, for every tick up to the view's own: whether his feet and eyes equal those of the view's tick, and how the animal heads to him.
if (everyTick) {
  const last = states.get(viewTick);
  const rows = [];
  for (let tick = 0; tick <= viewTick; tick += 1) {
    const st = states.get(tick); const a = walk.slotOf(st, rig.ALLIGATOR).animals[0];
    const pieces = rig.piecesOf(a, n); const nose = rig.noseOf(a, n); const eye = st.walker.head.p;
    const ahead2 = sub(nose, pieces[1].p); const toEye2 = sub(eye, pieces[1].p);
    const awayDeg = (Math.acos((ahead2[0] * toEye2[0] + ahead2[2] * toEye2[2]) / (Math.hypot(ahead2[0], ahead2[2]) * Math.hypot(toEye2[0], toEye2[2]))) * 180) / Math.PI;
    rows.push({ tick, same: same(st.walker.feet, last.walker.feet) && same(st.walker.head.p, last.walker.head.p), awayDeg, alongM: a.alongM, deepM: a.deepM, beat: rig.BEATS[walk.slotOf(st, rig.ALLIGATOR).beat], shows: rig.shows(a, n), wentM: a.wentM ?? null });
  }
  writeFileSync(resolve(out, 'headings.json'), `${JSON.stringify(rows)}\n`);
  const firstSame = rows.find((r) => r.same); const under = rows.filter((r) => r.same && r.awayDeg < 90);
  console.log(`HEADINGS his feet and eyes equal those of tick ${viewTick} from tick ${firstSame ? firstSame.tick : 'none'} on${rows.every((r) => r.tick < (firstSame?.tick ?? 0) || r.same) ? ', at every tick after it' : ', NOT at every tick after it'}; heads under 90 deg away at ${under.length} of those ticks: ${under.length ? `${under[0].tick} to ${under[under.length - 1].tick}` : 'none'}`);
  for (const r of rows.filter((r) => r.tick % 20 === 0 || r.tick === viewTick || (under.length && Math.abs(r.tick - under[under.length - 1].tick) <= 1))) console.log(`HEADINGS tick ${r.tick}: same ${r.same}; nose ${f(r.alongM)} m along, deep ${f(r.deepM)}, beat ${r.beat}, shows ${r.shows}; heads ${r.awayDeg.toFixed(1)} deg away`);
}
const px = (span, size) => (span ? Math.round((span[1] - span[0]) * size) + 1 : 0);
for (const t of [today, ...tries]) {
  const o = t.skin.overTheWater; const w = t.skin.whole; const e = t.eyesSeen;
  const inside = (group) => t.rays.filter((r) => r.group === group).every((r) => r.inFrame);
  const headPart = t.skin.overTheWaterByPart.head;
  console.log(`TABLE tick ${t.tick} | look ${JSON.stringify(t.lookAt.used)} | heads ${t.headsAwayDeg.toFixed(1)} deg away | eye far: ${e[0].seenPastItsOwnSkin}/130 seen, ${px(e[0].seenAcross01, format.width)}x${px(e[0].seenDown01, format.height)} px, mirror ${deg(e[0].mirrorOffSeenDeg)} deg off | eye near: ${e[1].seenPastItsOwnSkin}/130 seen, ${px(e[1].seenAcross01, format.width)}x${px(e[1].seenDown01, format.height)} px, mirror ${deg(e[1].mirrorOffSeenDeg)} deg off | eyes from the flame ${f(e[0].fromLightM)}, ${f(e[1].fromLightM)} m | in frame: eyes ${inside('eyes')}, nose ${inside('nose')}, head over the water ${headPart.inFrameAndCutByNeither}/${headPart.points} clear | body: ${w.inFrame}/${w.points} of all its points in the frame; over the water ${o.inFrameAndCutByNeither}/${o.points} in the frame and clear, cut by carried ${JSON.stringify(o.carriedBy)}, by the scene ${JSON.stringify(o.sceneBy)}`);
}
// Round 1: one line more for each try, by tick and by place on the line.
for (const t of [today, ...tries, ...alongTries]) {
  const o = t.skin.overTheWater;
  console.log(`R1 tick ${t.tick}${t.alongGiven !== null ? ` nose put at ${t.alongGiven} m` : ''}: nose ${f(t.animal.alongM)} m along, deep ${f(t.animal.deepM)}; heads ${deg(t.headsAwayDeg)} deg off the way to his eye (0 at him, 180 away); skin over the water ${o.inFrameAndCutByNeither}/${o.points} in the frame and cut by neither, carried ${JSON.stringify(o.carriedBy)}, scene ${JSON.stringify(o.sceneBy)}`);
  for (const e of t.eyesSeen) console.log(`   eye ${e.side}: ${f(e.fromEyeM)} m from his eye, ${e.fromLightM === null ? '?' : f(e.fromLightM)} m from the flame; of ${e.points} points ${e.overWater} over the water, ${e.turnedToHisEye} turned to his eye, ${e.seenPastItsOwnSkin} seen past its own skin${e.seenAcross01 ? ` (frame ${f(e.seenAcross01[0])}-${f(e.seenAcross01[1])}, ${f(e.seenDown01[0])}-${f(e.seenDown01[1])})` : ''}; the ball's mirror of the flame is ${deg(e.mirrorOffDeg)} deg off its nearest point, ${deg(e.mirrorOffSeenDeg)} off its nearest seen point`);
  for (const r of t.rays.filter((r) => r.group === 'eyes' || r.group === 'nose')) if (r.cuts.some((c) => c.kind !== 'water')) console.log(`   cut: ${r.name}: ${r.cuts.filter((c) => c.kind !== 'water').map((c) => `[${c.kind}] ${c.name}`).join('; ')}`);
}

if (today.rides) { for (const [k, r] of Object.entries(today.rides)) console.log(`R1 rides, ${k}: ${r.over} of ${r.points} points over the water, the highest ${f(r.highestOverM)} m over it; ${f(r.areaOverM2)} of ${f(r.areaM2)} m2 of skin wholly over it`); for (const e of today.eyeFromAnywhere) console.log(`R1 eye ${e.side}: seen best from ${e.upDeg} deg up and ${deg(e.offHeadingDeg)} deg off its heading: ${e.seen} of ${e.points} points; his eye stands ${deg(e.hisEyeUpDeg)} deg up from it`); }
