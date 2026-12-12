// Scratch (round 1 of the alligator, n4240 item 1): where the animal's head, nose and eyes and the hands' things fall
// in the frame of the view alligator.test, by code. Every number is read from the config, the layout and the still's
// own record; nothing is drawn on a picture.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runnerImport } from 'vite';
const root = process.env.STE_ROOT ?? '/home/user/workspace/ste';
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const { readWalkSources } = await imp('src/walk/sources-node.ts');
const { makeState, makeWorld, stepState, stillInputs } = await imp('src/walk/state.ts');
const { gatherSystems } = await imp('src/walk/systems.ts');
const R = await imp('src/creatures/alligator/rig.ts');
const A = await imp('src/creatures/alligator/draw.ts');
const H = await imp('src/hands/draw.ts');
const B = await imp('src/hands/built.ts');
const sources = readWalkSources(root);
const world = makeWorld(sources, gatherSystems());
const cfg = sources.config;
const view = cfg.views[process.env.VIEW ?? 'alligator.test'];
const rec = JSON.parse(readFileSync(resolve(root, process.env.RECORD ?? 'out/work/stills/view-alligator.test-film-2720x1530.json'), 'utf8'));
const tick = Number(process.env.TICK ?? view.state.tick);
let state = makeState(world, cfg.seed, view.state.preset);
const still = stillInputs(world);
while (state.tick < tick) state = stepState(world, state, still).state;
const n = R.alligatorNumbers(world);
const slot = state.slots[R.ALLIGATOR];
// the camera of the record
const cam = rec.drawn.drawnFrom; const W = rec.width ?? 2720; const Hh = rec.height ?? 1530;
const [w, h] = (rec.file.match(/(\d+)x(\d+)/) ?? []).slice(1).map(Number);
const conj = (q) => [-q[0], -q[1], -q[2], q[3]];
const rot = (q, v) => { const [x, y, z, s] = q; const ix = s * v[0] + y * v[2] - z * v[1], iy = s * v[1] + z * v[0] - x * v[2], iz = s * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2]; return [ix * s + iw * -x + iy * -z - iz * -y, iy * s + iw * -y + iz * -x - ix * -z, iz * s + iw * -z + ix * -y - iy * -x]; };
const tanV = Math.tan((cam.viewHeightDegrees * Math.PI) / 360); const tanH = tanV * (w / h);
const px = (p) => { const c = rot(conj(cam.q), [p[0] - cam.p[0], p[1] - cam.p[1], p[2] - cam.p[2]]); const d = -c[2]; return { x: Math.round((0.5 + c[0] / d / tanH / 2) * w), y: Math.round((0.5 - c[1] / d / tanV / 2) * h), awayM: +Math.hypot(...c).toFixed(3), ahead: d > 0 }; };
const f = (v) => v.map((x) => +x.toFixed(3));
const out = { head: rec.head ?? null, tick: state.tick, preset: view.state.preset, size: `${w}x${h}`, camera: { p: f(cam.p), viewHeightDegrees: cam.viewHeightDegrees }, walkerFeet: f(state.walker.feet), animals: [], hands: [] };
slot.animals.forEach((animal, i) => {
  const pieces = R.piecesOf(animal, n); const eyes = R.eyesOf(animal, n); const nose = R.noseOf(animal, n);
  out.animals.push({ part: A.ALLIGATOR_PARTS[i], line: animal.line, alongM: +animal.alongM.toFixed(3), deepM: +animal.deepM.toFixed(3), shows: R.shows(animal, n), lineLengthM: +n.lines[animal.line].lengthM.toFixed(3),
    nose: { p: f(nose), at: px(nose) }, pieces: pieces.map((p, k) => ({ k, p: f(p.p), at: px(p.p) })), eyes: eyes.map((e) => ({ p: f(e.p), at: px(e.p) })) });
});
const lightAt = rec.drawn.carriedLight?.at ?? null;
out.light = lightAt ? { p: f(lightAt), at: px(lightAt) } : null;
if (lightAt) for (const a of out.animals) { a.eyes.forEach((e) => { e.fromLightM = +Math.hypot(e.p[0] - lightAt[0], e.p[1] - lightAt[1], e.p[2] - lightAt[2]).toFixed(3); }); a.nose.fromLightM = +Math.hypot(a.nose.p[0] - lightAt[0], a.nose.p[1] - lightAt[1], a.nose.p[2] - lightAt[2]).toFixed(3); }
const st = rec.drawn.place.standing;
const things = H.drawing.draw(state.slots[H.drawing.slot], state.tick, world, { x: st.x, z: st.z, yawDeg: st.yawDeg });
for (const t of things) { if (!t.pose) continue; out.hands.push({ part: t.part, is: t.is, file: t.file ?? null, p: f(t.pose.p), at: px(t.pose.p) }); }
out.passAtM = n.passAtM ?? null; out.underAfterPassM = n.underAfterPassM; out.sizeM = f(n.size); out.liftM = n.liftM; out.restUpM = n.restUpM ?? null;
console.log(JSON.stringify(out, null, 1));
