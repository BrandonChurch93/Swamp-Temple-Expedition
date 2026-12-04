// The first estimate of the light bake of the whole world (kit/08-BUILD-ORDER.md, Phase 0, step 14),
// by code from world/layout.json, the config, and the bakes measured on the heavy test scene
// (out/work/bake/bake.json, written by bake.mjs).
//
//   node pipeline/blender/look/estimate.mjs            prints the estimate and writes out/work/bake/estimate.json
//
// Every number carries one label: MEASURED (it came from code that ran), STATED (the kit, the config
// or the layout says so) or ASSUMED (picked here; the reason is beside it). What is not known is
// named UNKNOWN and is not filled in.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** The four groups that are baked and where each one falls. `lantern` is live and is never baked (kit/03-METHOD.md, Light and the carried light). */
export const OUTSIDE = ['1', '2', '2a', '3', '4'];
export const INSIDE = ['5', '6', '7', '7a', '8'];
export const BAKED_GROUPS = { sun: OUTSIDE, sky: OUTSIDE, openings: INSIDE, dusk: [...OUTSIDE, '9'] };

/** Kinds of solid that take no baked light: the water is drawn each frame, and a void is a hole, not a thing. */
export const NOT_COUNTED = ['water', 'void'];
/** Kinds that are slabs with one face towards the walker: the top of a floor, the underside of a ceiling, the inner face of a wall. */
export const SLABS = ['floor', 'ceiling', 'wall'];

/** The outer area of one solid of the layout, in square metres: every face, and the faces a walker can come to see. */
export function solidArea(solid) {
  const [x, y, z] = solid.size;
  if (solid.shape === 'box') {
    const faces = [x * y, y * z, z * x];
    const all = 2 * (faces[0] + faces[1] + faces[2]);
    return { all, seen: SLABS.includes(solid.kind) ? Math.max(...faces) : all };
  }
  if (solid.shape === 'cylinder') {
    const axis = solid.axis || 'y';
    const length = axis === 'x' ? x : axis === 'z' ? z : y;
    const across = axis === 'x' ? [y, z] : axis === 'z' ? [x, y] : [x, z];
    const a = across[0] / 2; const b = across[1] / 2;
    // The rim of an ellipse, by Ramanujan's first form; a circle when the two are equal.
    const rim = Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
    const all = rim * length + 2 * Math.PI * a * b;
    return { all, seen: all };
  }
  throw new Error(`The solid "${solid.name}" has the shape "${solid.shape}", which this estimate does not know.`);
}

/** What the layout holds, area by area: square metres by kind, what was left out and why, and the plan of each area. */
export function layoutSurfaces(layout) {
  const areas = {};
  for (const area of layout.areas) {
    const byKind = {}; let all = 0; let seen = 0; let solids = 0; let underWater = 0;
    const water = typeof area.water_level_y === 'number' ? area.water_level_y : layout.water_level_y;
    const out = { water: { solids: 0, m2: 0 }, void: { solids: 0, m2: 0 }, moving: { solids: 0, m2: 0 } };
    for (const solid of area.solids || []) {
      const a = solidArea(solid);
      if (NOT_COUNTED.includes(solid.kind)) { out[solid.kind].solids += 1; out[solid.kind].m2 += a.all; continue; }
      if (solid.moves) { out.moving.solids += 1; out.moving.m2 += a.all; continue; }
      solids += 1; all += a.all; seen += a.seen;
      // A counted solid whose top lies under the water's surface: the bed. It is counted, and named.
      if (typeof water === 'number' && solid.centre[1] + solid.size[1] / 2 < water) underWater += a.seen;
      const k = byKind[solid.kind] || (byKind[solid.kind] = { solids: 0, allM2: 0, seenM2: 0 });
      k.solids += 1; k.allM2 += a.all; k.seenM2 += a.seen;
    }
    const b = area.bounds;
    areas[area.id] = { name: area.name, unit: area.unit, solids, allM2: all, seenM2: seen, underWaterM2: underWater, byKind, leftOut: out, planM2: (b.max[0] - b.min[0]) * (b.max[2] - b.min[2]) };
  }
  return areas;
}

/** The plan, in square metres, of the union of some areas' bounds (they overlap), counted on a grid of quarter metres. */
export function planUnion(layout, ids, step = 0.25) {
  const boxes = layout.areas.filter((a) => ids.includes(a.id)).map((a) => a.bounds);
  if (!boxes.length) return 0;
  const x0 = Math.min(...boxes.map((b) => b.min[0])); const x1 = Math.max(...boxes.map((b) => b.max[0]));
  const z0 = Math.min(...boxes.map((b) => b.min[2])); const z1 = Math.max(...boxes.map((b) => b.max[2]));
  let cells = 0;
  for (let x = x0 + step / 2; x < x1; x += step) for (let z = z0 + step / 2; z < z1; z += step) if (boxes.some((b) => x >= b.min[0] && x < b.max[0] && z >= b.min[2] && z < b.max[2])) cells += 1;
  return cells * step * step;
}

/**
 * The law of the measured bakes: seconds of the bake = microseconds x covered texels x samples.
 * Fitted through nothing, over the runs with every CPU and no denoiser. Returns the fit, each run's
 * own number, and how far the runs lie from the fit.
 */
export function timeLaw(runs) {
  const fair = runs.filter((r) => !r.settings.denoise && r.settings.threads === r.machine.cpus && r.atlas.covered.all > 0);
  if (!fair.length) return null;
  let top = 0; let bottom = 0;
  const each = fair.map((r) => { const work = r.atlas.covered.all * r.settings.samples; top += work * r.seconds.bake; bottom += work * work; return { run: r.run, size: r.atlas.size, texelsPerMetre: r.atlas.texelsPerMetre, samples: r.settings.samples, covered: r.atlas.covered.all, seconds: r.seconds.bake, microseconds: (r.seconds.bake * 1e6) / work }; });
  const microseconds = (top / bottom) * 1e6;
  const furthest = Math.max(...each.map((e) => Math.abs(e.microseconds / microseconds - 1)));
  return { microsecondsPerTexelSample: microseconds, runs: each, furthestFromTheFit: furthest, cpus: fair[0].machine.cpus };
}

/** Megabytes a million atlas texels, for each format, at the largest atlas measured. */
export function sizeLaw(runs) {
  const fair = runs.filter((r) => !r.settings.denoise && r.settings.threads === r.machine.cpus);
  if (!fair.length) return null;
  const largest = fair.reduce((a, r) => (r.atlas.size > a.atlas.size || (r.atlas.size === a.atlas.size && r.settings.samples > a.settings.samples) ? r : a));
  const formats = {};
  for (const f of largest.files.filter((x) => x.made)) formats[f.file.split('/').pop().replace(/^sun-\d+-/, '')] = f.bytes / largest.atlas.texels;
  return { run: largest.run, share: largest.atlas.share, bytesPerAtlasTexel: formats };
}

const ceilTo = (n, d = 1) => Math.ceil(n / d) * d;

/**
 * The estimate. `basis` is { layoutM2: {group: m2}, dressingM2: {group: m2} }; the law and the sizes
 * come from the measured runs, or are null where no bake has been run on this machine.
 */
export function estimate({ layout, config, runs, scene, densities = [16, 32], samples = [64, 256], atlasSize = 2048 }) {
  const surfaces = layoutSurfaces(layout);
  const law = runs && runs.length ? timeLaw(runs) : null;
  const sizes = runs && runs.length ? sizeLaw(runs) : null;
  const share = sizes ? sizes.share : null;
  const groups = {};
  for (const [group, ids] of Object.entries(BAKED_GROUPS)) {
    const layoutM2 = ids.reduce((a, id) => a + (surfaces[id] ? surfaces[id].seenM2 : 0), 0);
    const layoutAllM2 = ids.reduce((a, id) => a + (surfaces[id] ? surfaces[id].allM2 : 0), 0);
    const outside = ids.filter((id) => OUTSIDE.includes(id));
    const planM2 = planUnion(layout, outside);
    // ASSUMED, an upper figure: the growth the layout does not hold (the canopy the kit has built over
    // areas 1 to 4, vines, moss, roots, small trunks) is one heavy test scene's worth, surfaces and
    // leaves, over each outside area. The test scene's trunks are then counted beside the layout's.
    const dressingM2 = scene && outside.length ? outside.length * scene.surfacesM2 : 0;
    const leaves = scene && outside.length ? outside.length * scene.leaves : 0;
    groups[group] = { areas: ids, layoutM2, layoutAllM2, outsidePlanM2: planM2, dressingM2, leaves, at: {} };
    for (const density of densities) {
      const texelsLayout = layoutM2 * density * density;
      const texels = (layoutM2 + dressingM2) * density * density + leaves;
      const atlasTexels = share ? texels / share : null;
      const atlases = atlasTexels ? Math.ceil(atlasTexels / (atlasSize * atlasSize)) : null;
      const atlasesLayoutOnly = share ? Math.ceil(texelsLayout / share / (atlasSize * atlasSize)) : null;
      const hours = {};
      if (law) for (const s of samples) hours[s] = { layoutOnly: (texelsLayout * s * law.microsecondsPerTexelSample) / 3.6e9, withDressing: (texels * s * law.microsecondsPerTexelSample) / 3.6e9 };
      const megabytes = {};
      if (sizes && atlases) for (const [format, bytes] of Object.entries(sizes.bytesPerAtlasTexel)) megabytes[format] = { all: (atlases * atlasSize * atlasSize * bytes) / 1e6, layoutOnly: (atlasesLayoutOnly * atlasSize * atlasSize * bytes) / 1e6, each: (atlasSize * atlasSize * bytes) / 1e6 };
      groups[group].at[density] = { texelsLayoutOnly: Math.round(texelsLayout), texels: Math.round(texels), atlasTexels: atlasTexels ? Math.round(atlasTexels) : null, atlases, atlasesLayoutOnly, atlasSize, hours, megabytes, memoryMb: atlases ? (atlases * atlasSize * atlasSize * 8) / 1e6 : null, memoryMbLayoutOnly: atlasesLayoutOnly ? (atlasesLayoutOnly * atlasSize * atlasSize * 8) / 1e6 : null };
    }
  }
  const whole = {};
  for (const density of densities) {
    const sum = (pick) => Object.values(groups).reduce((a, g) => a + (pick(g.at[density]) || 0), 0);
    const hours = {};
    if (law) for (const s of samples) hours[s] = { layoutOnly: sum((g) => g.hours[s].layoutOnly), withDressing: sum((g) => g.hours[s].withDressing) };
    const megabytes = {}; const megabytesLayoutOnly = {};
    if (sizes) for (const format of Object.keys(sizes.bytesPerAtlasTexel)) { megabytes[format] = sum((g) => g.megabytes[format] && g.megabytes[format].all); megabytesLayoutOnly[format] = sum((g) => g.megabytes[format] && g.megabytes[format].layoutOnly); }
    whole[density] = { texelsLayoutOnly: sum((g) => g.texelsLayoutOnly), texels: sum((g) => g.texels), atlases: sum((g) => g.atlases), atlasesLayoutOnly: sum((g) => g.atlasesLayoutOnly), hours, megabytes, megabytesLayoutOnly, memoryMb: sum((g) => g.memoryMb), memoryMbLayoutOnly: sum((g) => g.memoryMbLayoutOnly) };
  }
  // What `quality.measures.texelsPerPixelMin` would ask if it were read as a light map's density: one
  // texel a pixel of a scene still, on the deck under the walker's eye.
  const still = config.formats.sceneStill; const fov = config.formats.captureFovDegrees; const eye = layout.eye_height_m;
  const texelsAMetreAtTheEye = (config.quality.measures.texelsPerPixelMin * still.width) / (2 * Math.tan((fov * Math.PI) / 360) * eye);
  return {
    surfaces, groups, whole, law, sizes, densities, samples, atlasSize, scene: scene || null,
    budgets: { hostedFileMaxMb: config.repo.hostedFileMaxMb, site: { totalMb: config.budgets.site.totalMb, largestFileMb: config.budgets.site.largestFileMb, firstLoadMb: config.budgets.site.firstLoadMb }, roughTextureMb: config.budgets.rough.textureMb },
    texelsPerPixelReadAsLightDensity: { texelsAMetreAtTheEye, texelsForTheLayoutSun: groups.sun.layoutM2 * texelsAMetreAtTheEye ** 2 },
  };
}

/** What the heavy test scene holds, from a run's record and the pieces: its surfaces, its leaves and its plan. */
export function sceneBasis(run, pieces) {
  let x0 = Infinity; let x1 = -Infinity; let z0 = Infinity; let z1 = -Infinity;
  for (const p of pieces.pieces) { x0 = Math.min(x0, p.position[0]); x1 = Math.max(x1, p.position[0]); z0 = Math.min(z0, p.position[2]); z1 = Math.max(z1, p.position[2]); }
  return { surfacesM2: run.mesh.surfacesAreaM2, leaves: run.atlas.covered.leaves, planM2: (x1 - x0) * (z1 - z0), planIs: 'the box, in plan, round the places of its pieces' };
}

const n0 = (n) => Math.round(n).toLocaleString('en-US');
const n1 = (n) => (Math.round(n * 10) / 10).toLocaleString('en-US');
const n2 = (n) => (Math.round(n * 100) / 100).toLocaleString('en-US');

/** The estimate as plain sentences. */
export function sentences(e) {
  const out = [];
  const s = e.surfaces;
  const total = (ids, key) => ids.reduce((a, id) => a + s[id][key], 0);
  const left = (key) => Object.values(s).reduce((a, x) => ({ solids: a.solids + x.leftOut[key].solids, m2: a.m2 + x.leftOut[key].m2 }), { solids: 0, m2: 0 });
  out.push(`Counted, by code from world/layout.json (MEASURED from STATED sizes, themselves ESTIMATED or CHOSEN in the layout): every solid that is not water, not a void and does not move; a box by its six faces, a cylinder by its side and two ends; of a floor, a ceiling and a wall only the largest face (the top, the underside, the inner face). Outside (areas 1, 2, 2a, 3, 4): ${n0(total(OUTSIDE, 'seenM2'))} m2 (${n0(total(OUTSIDE, 'allM2'))} m2 with every face). Inside (areas 5, 6, 7, 7a, 8): ${n0(total(INSIDE, 'seenM2'))} m2 (${n0(total(INSIDE, 'allM2'))} m2 with every face). Area 9, the escape, adds ${n0(s['9'] ? s['9'].seenM2 : 0)} m2 of its own; its light, dusk, falls on the outside areas again.`);
  const kindM2 = (ids, kind) => ids.reduce((a, id) => a + (s[id].byKind[kind] ? s[id].byKind[kind].seenM2 : 0), 0);
  out.push(`Of the outside figure, ${n0(total(OUTSIDE, 'underWaterM2'))} m2 lies wholly under the water's surface (the bed): it is counted, and whether the bed takes baked light at all is the builder's to say. ${n0(kindM2(OUTSIDE, 'tree'))} m2 is the trunks, each counted as a cylinder of the width the layout gives at the water line; the layout's own notes say a trunk narrows above its buttress, so the trunks are counted high.`);
  out.push(`Left out, by rule: water (${left('water').solids} solids; drawn each frame), voids (${left('void').solids}; holes), and what moves (${left('moving').solids} solids, ${n0(left('moving').m2)} m2; a thing that moves cannot keep a light baked where it stood).`);
  out.push('The layout does not give: the canopy, leaves, vines, moss, small trunks and roots beyond the few it names; the relief of any surface (a carved head is a box); the banks and the far trees beyond the areas\' bounds; which faces are hidden against each other; small props. All of that is UNKNOWN from the layout.');
  if (e.scene) out.push(`ASSUMED for the growth outside, as an upper figure: one heavy test scene's worth (${n0(e.scene.surfacesM2)} m2 of surfaces and ${n0(e.scene.leaves)} leaves, MEASURED on its pieces) over each of the ${OUTSIDE.length} outside areas, so ${n0(e.groups.sun.dressingM2)} m2 and ${n0(e.groups.sun.leaves)} leaves more in each outside group; its trunks are then counted beside the layout's own. The outside areas cover ${n0(e.groups.sun.outsidePlanM2)} m2 of plan and the test scene's pieces stand on ${n0(e.scene.planM2)} m2 (${e.scene.planIs}). Each figure below is given twice: with that growth, and for the layout's surfaces alone.`);
  if (e.law) out.push(`The law of time (MEASURED, ${e.law.cpus} CPUs, ${e.law.runs.length} bakes): ${e.law.microsecondsPerTexelSample.toFixed(3)} microseconds a covered texel a sample; the bakes lie within ${(e.law.furthestFromTheFit * 100).toFixed(0)}% of it (by atlas: ${[...new Set(e.law.runs.map((r) => r.size))].sort((a, b) => a - b).map((size) => { const of = e.law.runs.filter((r) => r.size === size).map((r) => r.microseconds); return `${size} squared ${Math.min(...of).toFixed(2)} to ${Math.max(...of).toFixed(2)}`; }).join(', ')}). ASSUMED: the other three groups and the world's own surfaces cost the same a texel a sample as the sun on the test scene. That is UNKNOWN until one of each is baked: a sky lights every texel and a room bounces more.`);
  else out.push('No bake is recorded on this machine: the hours and the megabytes are UNKNOWN here. Run pipeline/blender/look/bake.mjs first.');
  out.push(`The density: the kit names none for baked light (UNKNOWN there). Two are taken, ${e.densities.join(' and ')} texels a metre, both ASSUMED, for two reasons. They lie beside the densities MEASURED on the test scene${e.law ? ` (${[...new Set(e.law.runs.map((r) => r.size))].sort((a, b) => a - b).map((size) => `${e.law.runs.find((r) => r.size === size).texelsPerMetre} texels a metre at ${size} squared`).join(', ')})` : ''}, so the law of time is used where it was measured. And the edge of a shadow of a sun 0.53 degrees wide is as wide as 0.9% of the way from the thing that throws it: a texel of ${n1(100 / e.densities[e.densities.length - 1])} cm holds the edge of a shadow thrown from ${n1(100 / e.densities[e.densities.length - 1] / 0.92)} m off or more, a texel of ${n1(100 / e.densities[0])} cm from ${n1(100 / e.densities[0] / 0.92)} m or more; a nearer shadow comes out softer than the sun makes it. Which of the two the look needs is for the look sample of Phase 3 to show, beside its picture.`);
  for (const d of e.densities) {
    const w = e.whole[d];
    out.push(`At ${d} texels a metre (ASSUMED; a texel of ${n1(100 / d)} cm): ${Object.entries(e.groups).map(([g, v]) => `${g} ${n1(v.at[d].texels / 1e6)} million texels`).join(', ')}; ${n1(w.texels / 1e6)} million in all (${n1(w.texelsLayoutOnly / 1e6)} million from the layout's own surfaces alone).`);
    if (e.law) out.push(`  Hours on one ${e.law.cpus}-CPU machine, all four groups: ${e.samples.map((k) => `${n2(w.hours[k].withDressing)} at ${k} samples (${n2(w.hours[k].layoutOnly)} for the layout's surfaces alone)`).join('; ')}.`);
    if (e.sizes) {
      out.push(`  Files: ${w.atlases} atlases of ${e.atlasSize} x ${e.atlasSize} (${Object.entries(e.groups).map(([g, v]) => `${g} ${v.at[d].atlases}`).join(', ')}; ${w.atlasesLayoutOnly} for the layout's surfaces alone), filled as the measured atlas was (${(e.sizes.share * 100).toFixed(0)}%). Megabytes in all, and each file, at the measured bytes a texel of ${e.sizes.run}: ${Object.entries(w.megabytes).map(([f, mb]) => `${f} ${n0(mb)} MB (${n0(w.megabytesLayoutOnly[f])} MB for the layout alone; ${n1(e.groups.sun.at[d].megabytes[f].each)} MB a file${e.groups.sun.at[d].megabytes[f].each > e.budgets.hostedFileMaxMb ? ', OVER repo.hostedFileMaxMb: split into four of half the side' : ''})`).join('; ')}. ASSUMED: the other groups pack as the sun does; a sky lights every texel and will pack worse. Which atlases the first load holds is UNKNOWN: the estimate does not split a group by area, so nothing is held against firstLoadMb.`);
      out.push(`  Held against the budgets (STATED in the config): budgets.site.totalMb ${e.budgets.site.totalMb}, largestFileMb ${e.budgets.site.largestFileMb}, firstLoadMb ${e.budgets.site.firstLoadMb}; budgets.rough.textureMb ${e.budgets.roughTextureMb}. In the card's memory, as 16-bit float RGBA with no smaller copies (ASSUMED, 8 bytes a texel): ${n0(w.memoryMb)} MB for the four groups (${n0(w.memoryMbLayoutOnly)} MB for the layout alone); the smaller set of the rough tier, at half the side, a quarter of that.`);
    }
  }
  out.push(`quality.measures.texelsPerPixelMin (${n0(1)} texel a pixel) is a measure of surface texture. Read as a light map's density it would ask ${n0(e.texelsPerPixelReadAsLightDensity.texelsAMetreAtTheEye)} texels a metre on the deck under the eye and ${n1(e.texelsPerPixelReadAsLightDensity.texelsForTheLayoutSun / 1e9)} billion texels for the sun group alone: the kit names no density for baked light, and this estimate does not take that one.`);
  return out;
}

async function main() {
  const { ROOT, readConfig, mountainTime } = await import('../../../tools/lib/config.mjs');
  const { makeRecord, writeJson } = await import('../../../tools/lib/record.mjs');
  const layout = JSON.parse(readFileSync(join(ROOT, 'world/layout.json'), 'utf8'));
  const config = readConfig();
  const bakeFile = join(ROOT, 'out/work/bake/bake.json');
  const piecesFile = join(ROOT, 'out/work/testscene/pieces.json');
  const runs = existsSync(bakeFile) ? JSON.parse(readFileSync(bakeFile, 'utf8')).runs : [];
  const scene = runs.length && existsSync(piecesFile) ? sceneBasis(runs[0], JSON.parse(readFileSync(piecesFile, 'utf8'))) : null;
  const e = estimate({ layout, config, runs, scene });
  const lines = sentences(e);
  writeJson(join(ROOT, 'out/work/bake/estimate.json'), makeRecord('estimate', { made: mountainTime(), what: 'The first estimate of the light bake of the whole world (Phase 0, step 14).', ...e, sentences: lines }));
  console.log(lines.join('\n'));
  console.log('estimate: written to out/work/bake/estimate.json');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((error) => { console.error(`estimate: ${error.message}`); process.exit(1); });
