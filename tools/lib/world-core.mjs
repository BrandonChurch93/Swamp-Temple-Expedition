// The checks of `npm run world` and the plan it draws. kit/08-BUILD-ORDER.md, Phase 0, step 12;
// kit/05-ARCHITECTURE.md, The helper commands (the row `world`); kit/07-QUALITY-BAR.md, Machine checks.
// Everything here is plain data in and plain data out, so the tests need no file and no browser.
// The plan is made from world/layout.json alone. It is never drawn over a picture, it carries no
// grid, no cells, no rulers and no numbered squares, and it is checked by code, not by eye.
import { createHash } from 'node:crypto';
import { thingsOf } from './things.mjs';

const sha = (text) => createHash('sha256').update(text).digest('hex');
const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const round1 = (n) => Math.round(n * 10) / 10;
const isPoint = (p) => Array.isArray(p) && p.length === 3 && p.every((n) => typeof n === 'number' && Number.isFinite(n));
const line = (ok, check, evidence) => ({ ok: Boolean(ok), check, evidence });

/** The area ids a unit of the config names: "2a" is one, "1, 2, 2a, 9" is four, "all" is every area of the layout. */
export function unitAreaIds(unit, layout) {
  const text = String(unit.area ?? '').trim();
  if (text === 'all') return layout.areas.map((a) => a.id);
  return text.split(',').map((s) => s.trim()).filter(Boolean);
}

/** Every camera of the layout, with the area it stands in. */
export function layoutCameras(layout) {
  return layout.areas.flatMap((area) => (area.cameras || []).map((camera) => ({ area: area.id, camera })));
}

function cameraFaults(camera) {
  const faults = [];
  if (!isPoint(camera.p)) faults.push('no place (p)');
  if (!isPoint(camera.look_at)) faults.push('no point it looks at (look_at)');
  if (isPoint(camera.p) && isPoint(camera.look_at) && d3(camera.p, camera.look_at) === 0) faults.push('it looks at its own place');
  if (!(typeof camera.vfov_deg === 'number' && camera.vfov_deg > 0 && camera.vfov_deg < 180)) faults.push('no field of view (vfov_deg)');
  if (!(Array.isArray(camera.picture_size) && camera.picture_size.length === 2 && camera.picture_size.every((n) => Number.isInteger(n) && n > 0))) faults.push('no picture size');
  return faults;
}

/** The floor under a place in plan: the area's own, or, where the area has none (the escape), that of the room the place stands in. */
export function floorUnder(layout, areaId, p) {
  const own = layout.areas.find((a) => a.id === areaId);
  if (own && typeof own.floor_y === 'number') return { y: own.floor_y, area: own.id };
  const inside = layout.areas
    .filter((a) => typeof a.floor_y === 'number' && a.bounds && p[0] >= a.bounds.min[0] && p[0] <= a.bounds.max[0] && p[2] >= a.bounds.min[2] && p[2] <= a.bounds.max[2])
    .sort((a, b) => (a.bounds.max[0] - a.bounds.min[0]) * (a.bounds.max[2] - a.bounds.min[2]) - (b.bounds.max[0] - b.bounds.min[0]) * (b.bounds.max[2] - b.bounds.min[2]))[0];
  return inside ? { y: inside.floor_y, area: inside.id } : null;
}

/**
 * The camera of one view, found in the layout. Returns { ok, how, evidence }.
 * A view's `camera` in the config is words. Five kinds of words are known:
 *   "world/layout.json, the camera of S01"       a camera of the layout, by its picture
 *   "... of roots.test, raised to walk.eyeHeightM over the floor, ..."     a walker's still, from its test view
 *   "... (world/layout.json: the path point [x, y, z]) ..."                a point of the layout's path
 *   "... at a place where the walker can stand, in front of the <thing> made from <key> and no further than <n> m from its face ..."
 *                                                 a close view the builder places in the view's own unit (addendum 012, rule 6)
 *   the hands' view and the film: no camera in the layout; the builder places the one, the take gives the other
 */
export function findViewCamera(viewId, config, layout) {
  const view = config.views[viewId];
  const words = String(view.camera || '');
  const cameras = layoutCameras(layout);
  const unitAreas = config.units[view.unit] ? unitAreaIds(config.units[view.unit], layout) : null;

  const ofKey = words.match(/^world\/layout\.json, the camera of (\S+)$/);
  if (ofKey) {
    const key = config.keys[ofKey[1]] || (config.keysPending || {})[ofKey[1]];
    if (!key) return { ok: false, how: 'layout', evidence: `names the picture ${ofKey[1]}, which is not in keys` };
    const found = cameras.filter((c) => c.camera.picture === key.now || c.camera.picture === key.file);
    if (found.length === 0) return { ok: false, how: 'layout', evidence: `no camera in the layout carries the picture of ${ofKey[1]}` };
    if (found.length > 1) return { ok: false, how: 'layout', evidence: `${found.length} cameras in the layout carry the picture of ${ofKey[1]}` };
    const { area, camera } = found[0];
    const faults = cameraFaults(camera);
    if (faults.length) return { ok: false, how: 'layout', evidence: `the camera of ${ofKey[1]} in area ${area}: ${faults.join(', ')}` };
    if (unitAreas && !unitAreas.includes(area)) return { ok: false, how: 'layout', evidence: `the camera of ${ofKey[1]} stands in area ${area}, which is not an area of the unit ${view.unit} (${unitAreas.join(', ')})` };
    return { ok: true, how: 'layout', area, camera, evidence: `the camera of ${ofKey[1]} in area ${area}: at [${camera.p.join(', ')}], ${camera.vfov_deg} degrees high, ${camera.picture_size.join('x')}` };
  }

  const walker = words.match(/of (\S+\.test), raised to walk\.eyeHeightM over the floor/);
  if (walker) {
    const testId = walker[1];
    if (!config.views[testId]) return { ok: false, how: 'walker', evidence: `stands on ${testId}, which is not a view` };
    const test = findViewCamera(testId, config, layout);
    if (!test.ok || !test.camera) return { ok: false, how: 'walker', evidence: `stands on ${testId}, whose camera is not found: ${test.evidence}` };
    const floor = floorUnder(layout, test.area, test.camera.p);
    if (!floor) return { ok: false, how: 'walker', evidence: `no floor in the layout under the place of ${testId}, [${test.camera.p.join(', ')}]` };
    const eye = Math.round((floor.y + config.walk.eyeHeightM) * 1000) / 1000;
    return { ok: true, how: 'walker', area: test.area, evidence: `from ${testId}: its place in plan [${test.camera.p[0]}, ${test.camera.p[2]}], the floor of area ${floor.area} at ${floor.y}, so the eyes at ${eye}` };
  }

  const pathPoint = words.match(/world\/layout\.json: the path point \[([^\]]+)\]/);
  if (pathPoint) {
    const p = pathPoint[1].split(',').map((s) => Number(s.trim()));
    const hit = layout.areas.find((a) => (a.path || []).some((pt) => isPoint(pt.p) && pt.p.every((n, i) => n === p[i])));
    if (!hit) return { ok: false, how: 'path point', evidence: `the layout's path holds no point [${p.join(', ')}]` };
    if (unitAreas && !unitAreas.includes(hit.id)) return { ok: false, how: 'path point', evidence: `the path point [${p.join(', ')}] is in area ${hit.id}, which is not an area of the unit ${view.unit}` };
    return { ok: true, how: 'path point', area: hit.id, evidence: `the path point [${p.join(', ')}] is in area ${hit.id}; the builder places the view there and records it (the config's own words)` };
  }

  // A close view that stands at no picture's camera (addendum 012, rule 6). The layout has no camera for it; what
  // the layout and the config can be held to is that the picture named is one of the unit's and one of the view's
  // look targets, that the unit has a floor with a path for the walker to stand on, and that its area has the thing.
  const close = words.match(/at a place where the walker can stand, in front of the (.+?) made from (\S+) and no further than (\S+) m from its face/);
  if (close) {
    const [, thing, keyId, far] = close;
    const how = 'placed';
    const unit = config.units[view.unit];
    if (!unit || !unitAreas) return { ok: false, how, evidence: `its unit ${view.unit} is no unit of the config, so there is no area to place it in` };
    if (!(config.keys[keyId] || (config.keysPending || {})[keyId])) return { ok: false, how, evidence: `names the picture ${keyId}, which is not in keys` };
    if (!(unit.keys || []).includes(keyId)) return { ok: false, how, evidence: `the ${thing} is made from ${keyId}, which is not a picture of the unit ${view.unit} (${(unit.keys || []).join(', ')})` };
    if (!(view.lookTargets || []).includes(keyId)) return { ok: false, how, evidence: `the ${thing} is made from ${keyId}, which is not one of the view's look targets (${(view.lookTargets || []).join(', ') || 'none'})` };
    const farM = Number(far);
    if (!(Number.isFinite(farM) && farM > 0)) return { ok: false, how, evidence: `"no further than ${far} m" is no distance over zero` };
    const areas = unitAreas.map((id) => layout.areas.find((a) => a.id === id)).filter(Boolean);
    const stand = areas.find((a) => typeof a.floor_y === 'number' && (a.path || []).length);
    if (!stand) return { ok: false, how, evidence: `the unit ${view.unit} has no area with a floor and a path in the layout for the walker to stand on` };
    const word = thing.trim().toLowerCase();
    const things = areas.flatMap((a) => (a.solids || []).filter((solid) => String(solid.name || '').toLowerCase().split(/[^a-z0-9]+/).includes(word)));
    if (!things.length) return { ok: false, how, evidence: `no solid of area ${areas.map((a) => a.id).join(', ')} in the layout is a ${thing} by its name, so there is none to stand in front of` };
    return { ok: true, how, area: stand.id, evidence: `no camera in the layout: the builder places it in its own unit ${view.unit} (area ${stand.id}, a floor and ${stand.path.length} path points), at walk.eyeHeightM over the floor, no further than ${farM} m from the face of the ${thing} made from ${keyId} (a picture of the unit and a look target of the view; ${things.length} solids of the area carry "${word}" in their names), and records the place, the state and the tick` };
  }

  if (viewId === 'whole.film') return { ok: true, how: 'take', evidence: 'no camera of its own: the performer\'s take gives it, cut as the film is cut' };

  if (/the walker's own view/.test(words) && unitAreas) {
    const sample = thingsOf(config.units).find(([, u]) => u.lookSample);
    const area = sample ? layout.areas.find((a) => a.unit === sample[0]) : null;
    if (!area || !(area.path || []).length) return { ok: false, how: 'placed', evidence: 'the look-sample unit has no area with a path in the layout to stand the view on' };
    return { ok: true, how: 'placed', area: area.id, evidence: `no camera in the layout: the builder places it on the path of the look-sample unit ${sample[0]} (area ${area.id}, ${area.path.length} path points) and records it` };
  }
  return { ok: false, how: 'unknown', evidence: `its camera words are not understood: "${words.slice(0, 90)}"` };
}

/**
 * What the layout's path gives, to set beside walk.measured. A leg is waded when either of its ends
 * stands under the water's surface. In the escape the water is in every room, so every leg from the
 * first point under the water to the round door (the origin; inside is -z) is waded.
 */
export function measureWalk(layout) {
  const water = layout.water_level_y;
  const walk = layout.walk_speed_m_s;
  const wade = layout.wade_speed_m_s;
  const wayIn = [];
  for (const area of layout.areas) {
    if (area.id === '7a' || area.unit === 'sideroom' || area.unit === 'escape') continue;
    for (const pt of area.path || []) wayIn.push(pt);
  }
  let wayInM = 0; let wadedM = 0; let wayInStops = 0;
  wayIn.forEach((pt, i) => {
    wayInStops += pt.stop_s || 0;
    if (i === 0) return;
    const s = d3(wayIn[i - 1].p, pt.p);
    wayInM += s;
    if (wayIn[i - 1].p[1] < water || pt.p[1] < water) wadedM += s;
  });
  const side = (layout.areas.find((a) => a.unit === 'sideroom') || { path: [] }).path;
  let sideRoomM = 0;
  side.forEach((pt, i) => { if (i > 0) sideRoomM += d3(side[i - 1].p, pt.p); });

  const escape = (layout.areas.find((a) => a.unit === 'escape') || { path: [] }).path;
  const boatAt = escape.findIndex((pt) => /^Into the boat/.test(pt.note || ''));
  const firstWet = escape.findIndex((pt) => pt.p[1] < water);
  const doorAt = escape.findIndex((pt, i) => i > firstWet && pt.p[2] >= 0);
  let escapeM = 0; let boatLegM = 0; let escapeWetM = 0; let escapeStops = 0;
  escape.forEach((pt, i) => {
    escapeStops += pt.stop_s || 0;
    if (i === 0) return;
    const s = d3(escape[i - 1].p, pt.p);
    if (boatAt >= 0 && i > boatAt) { boatLegM += s; return; }
    escapeM += s;
    if (firstWet >= 0 && doorAt >= 0 && i > firstWet && i <= doorAt) escapeWetM += s;
  });
  const wayInSeconds = (wayInM - wadedM) / walk + wadedM / wade + wayInStops;
  const escapeSeconds = (escapeM - escapeWetM) / walk + escapeWetM / wade + escapeStops;
  return {
    wayInM: round1(wayInM), wadedM: round1(wadedM), sideRoomM: round1(sideRoomM), escapeM: round1(escapeM), boatLegM: round1(boatLegM),
    wayInSeconds: Math.round(wayInSeconds), escapeSeconds: Math.round(escapeSeconds), wholeSeconds: Math.round(wayInSeconds) + Math.round(escapeSeconds),
    detail: { wayInStops, escapeStops, escapeWetM: round1(escapeWetM), boatPointFound: boatAt >= 0, walkSpeed: walk, wadeSpeed: wade },
  };
}

/** Every check of `npm run world` but the plan. Returns a list of { ok, check, evidence }. */
export function checkWorld({ config, inventoryText, layoutText }) {
  const lines = [];
  const invSha = sha(inventoryText);
  const laySha = sha(layoutText);
  lines.push(line(invSha === config.world.inventory.sha256, `${config.world.inventory.path} has the sha256 of world.inventory.sha256`, invSha === config.world.inventory.sha256 ? invSha : `the file reads ${invSha}, the config ${config.world.inventory.sha256}`));
  lines.push(line(laySha === config.world.layout.sha256, `${config.world.layout.path} has the sha256 of world.layout.sha256`, laySha === config.world.layout.sha256 ? laySha : `the file reads ${laySha}, the config ${config.world.layout.sha256}`));

  let layout;
  try {
    layout = JSON.parse(layoutText);
    JSON.parse(inventoryText);
  } catch (error) {
    lines.push(line(false, 'both world files are read as JSON', String(error.message)));
    return { lines, layout: null };
  }
  const areaIds = layout.areas.map((a) => a.id);
  lines.push(line(new Set(areaIds).size === areaIds.length && areaIds.length > 0, 'the layout names each area once', `${areaIds.length} areas: ${areaIds.join(', ')}`));

  for (const [unitId, unit] of thingsOf(config.units)) {
    const ids = unitAreaIds(unit, layout);
    const missing = ids.filter((id) => !areaIds.includes(id));
    const own = layout.areas.filter((a) => a.unit === unitId).map((a) => a.id);
    const faults = [];
    if (ids.length === 0) faults.push('the config names no area for it');
    if (missing.length) faults.push(`area ${missing.join(', ')} is not in the layout`);
    if (own.length && !(own.length === 1 && ids.length === 1 && own[0] === ids[0])) faults.push(`the layout gives it area ${own.join(', ')}, the config ${ids.join(', ')}`);
    const what = own.length ? `area ${ids.join(', ')}, its own in the layout` : `${unit.area === 'all' ? `every area (${ids.length})` : `area ${ids.join(', ')}`}, each in the layout`;
    lines.push(line(faults.length === 0, `unit ${unitId} has its area`, faults.length ? faults.join('; ') : what));
  }
  const strays = layout.areas.filter((a) => !config.units[a.unit]).map((a) => `${a.id} (${a.unit})`);
  lines.push(line(strays.length === 0, 'every area of the layout belongs to a unit of the config', strays.length ? `not a unit: ${strays.join(', ')}` : `${layout.areas.length} areas, ${new Set(layout.areas.map((a) => a.unit)).size} units`));

  for (const [viewId] of thingsOf(config.views)) {
    const found = findViewCamera(viewId, config, layout);
    lines.push(line(found.ok, `view ${viewId} has its camera`, found.evidence));
  }

  const wanted = config.walk.measured;
  const got = measureWalk(layout);
  const off = Object.keys(wanted).filter((k) => got[k] !== wanted[k]);
  lines.push(line(off.length === 0, 'walk.measured is what the layout\'s path gives', off.length
    ? off.map((k) => `${k}: the path gives ${got[k]}, the config ${wanted[k]}`).join('; ')
    : `way in ${got.wayInM} m in ${got.wayInSeconds} s (${got.wadedM} m waded, ${got.detail.wayInStops} s of stops), escape ${got.escapeM} m in ${got.escapeSeconds} s, whole ${got.wholeSeconds} s, side room ${got.sideRoomM} m, boat leg ${got.boatLegM} m`));

  const differences = Array.isArray(layout.differences) ? layout.differences.length : -1;
  lines.push(line(differences === config.world.layout.differences, 'world.layout.differences is the number of lines under differences', `the layout holds ${differences}, the config ${config.world.layout.differences}`));
  return { lines, layout, measured: got };
}

// ---- The plan -------------------------------------------------------------------------------

const SCALE = 12; // pixels a metre
const MARGIN = 56;
const FONT = 15;
const CHAR = 0.6; // the width of a letter against its height, a safe over-estimate for a sans-serif face
// Flat fills, one a kind of place: outside over water, outside on stone, inside. No pattern, no hatch.
const FILL = { water: '#27413b', stone: '#56534a', inside: '#6b5a44', whole: '#16211f' };

const xmlEscape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * The plan as data: where each area and its name go, and the route. The way in runs from left to
 * right: the layout's -z, the way into the site, is the plan's +x; the layout's +x is the plan's +y.
 */
export function planModel(layout) {
  const minZ = Math.min(...layout.areas.map((a) => a.bounds.min[2]));
  const maxZ = Math.max(...layout.areas.map((a) => a.bounds.max[2]));
  const minX = Math.min(...layout.areas.map((a) => a.bounds.min[0]));
  const maxX = Math.max(...layout.areas.map((a) => a.bounds.max[0]));
  const px = (z) => Math.round((MARGIN + (maxZ - z) * SCALE) * 10) / 10;
  const py = (x) => Math.round((MARGIN + (x - minX) * SCALE) * 10) / 10;
  const width = Math.round(MARGIN * 2 + (maxZ - minZ) * SCALE);
  const height = Math.round(MARGIN * 2 + (maxX - minX) * SCALE);

  const areas = layout.areas.map((a) => {
    const widthM = a.bounds.max[2] - a.bounds.min[2];
    const depthM = a.bounds.max[0] - a.bounds.min[0];
    const whole = a.unit === 'escape';
    const kind = whole ? 'whole' : (typeof a.water_level_y === 'number' && a.floor_y !== null && a.floor_y < 0 && a.bounds.min[2] >= 0 ? 'water' : (a.bounds.min[2] >= -4 ? 'stone' : 'inside'));
    return { id: a.id, unit: a.unit, name: a.name, kind, x: px(a.bounds.max[2]), y: py(a.bounds.min[0]), w: Math.round(widthM * SCALE * 10) / 10, h: Math.round(depthM * SCALE * 10) / 10, alongM: round1(widthM), acrossM: round1(depthM) };
  }).sort((a, b) => b.w * b.h - a.w * a.h); // the largest first, so a smaller area is never hidden under a larger

  // Names: at the middle of the area where that is free, else a row up or down. Checked below, never by eye.
  const labels = [];
  const byOrder = [...areas].sort((a, b) => a.w * a.h - b.w * b.h);
  for (const area of byOrder) {
    const w = Math.ceil(area.name.length * FONT * CHAR) + 8;
    const h = FONT + 8;
    const cx = area.kind === 'whole' ? MARGIN + w / 2 + 6 : area.x + area.w / 2;
    const cy = area.kind === 'whole' ? MARGIN + h / 2 + 4 : area.y + area.h / 2;
    let placed = null;
    for (let step = 0; step < 40 && !placed; step += 1) {
      const dy = (step % 2 === 0 ? 1 : -1) * Math.ceil(step / 2) * (h + 2);
      const box = { x: Math.min(Math.max(cx - w / 2, 2), width - w - 2), y: cy - h / 2 + dy, w, h };
      if (box.y < 2 || box.y + box.h > height - 2) continue;
      if (!labels.some((l) => overlap(l.box, box))) placed = box;
    }
    labels.push({ id: area.id, name: area.name, box: placed || { x: 2, y: 2, w, h }, placed: Boolean(placed) });
  }

  const routeOf = (path) => path.map((pt) => [px(pt.p[2]), py(pt.p[0])]);
  const wayIn = [];
  for (const a of layout.areas) if (a.unit !== 'sideroom' && a.unit !== 'escape') for (const pt of a.path || []) wayIn.push(pt);
  const side = (layout.areas.find((a) => a.unit === 'sideroom') || { path: [] }).path;
  const escape = (layout.areas.find((a) => a.unit === 'escape') || { path: [] }).path;
  return { width, height, scalePxPerM: SCALE, areas, labels, routes: { wayIn: routeOf(wayIn), sideRoom: routeOf(side), escape: routeOf(escape) } };
}

/** The plan as SVG text: flat shapes, the route, the names. Nothing else. */
export function planSvg(layout) {
  const m = planModel(layout);
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${m.width}" height="${m.height}" viewBox="0 0 ${m.width} ${m.height}" font-family="Helvetica, Arial, sans-serif">`);
  out.push(`<title>${xmlEscape(layout.project)}: the plan of the route, drawn from world/layout.json alone</title>`);
  out.push(`<rect class="ground" x="0" y="0" width="${m.width}" height="${m.height}" fill="#0d1413"/>`);
  for (const a of m.areas) out.push(`<rect class="area" data-area="${xmlEscape(a.id)}" data-unit="${xmlEscape(a.unit)}" x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="3" fill="${FILL[a.kind]}"/>`);
  const d = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]} ${p[1]}`).join(' ');
  out.push(`<path class="route" data-route="escape" d="${d(m.routes.escape)}" fill="none" stroke="#7fb7c9" stroke-opacity="0.55" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`);
  out.push(`<path class="route" data-route="way-in" d="${d(m.routes.wayIn)}" fill="none" stroke="#e8c98a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`);
  if (m.routes.sideRoom.length > 1) out.push(`<path class="route" data-route="side-room" d="${d(m.routes.sideRoom)}" fill="none" stroke="#e8c98a" stroke-opacity="0.7" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`);
  for (const l of m.labels) {
    out.push(`<rect class="name-back" x="${l.box.x}" y="${l.box.y}" width="${l.box.w}" height="${l.box.h}" rx="4" fill="#0d1413" fill-opacity="0.72"/>`);
    out.push(`<text class="name" data-area="${xmlEscape(l.id)}" x="${l.box.x + l.box.w / 2}" y="${l.box.y + l.box.h / 2}" font-size="${FONT}" fill="#f1ead8" text-anchor="middle" dominant-baseline="central">${xmlEscape(l.name)}</text>`);
  }
  out.push('</svg>');
  return { svg: `${out.join('\n')}\n`, model: m };
}

/** The plan checked by code: the SVG text is read back and set against the layout. */
export function checkPlan(svg, layout) {
  const lines = [];
  const m = planModel(layout);
  const areaTags = [...svg.matchAll(/<rect class="area" data-area="([^"]*)"/g)].map((x) => x[1]);
  const want = layout.areas.map((a) => a.id);
  lines.push(line(areaTags.length === want.length && want.every((id) => areaTags.includes(xmlEscape(id))), 'the plan holds one flat shape for every area of the layout', `${areaTags.length} shapes for ${want.length} areas`));
  const names = [...svg.matchAll(/<text class="name"[^>]*>([^<]*)<\/text>/g)].map((x) => x[1]);
  const missing = layout.areas.filter((a) => !names.includes(xmlEscape(a.name))).map((a) => a.name);
  lines.push(line(missing.length === 0 && names.length === layout.areas.length, 'every area carries its name, and nothing else is written on the plan', missing.length ? `no name for: ${missing.join(', ')}` : `${names.length} names: ${names.join(', ')}`));
  const clash = [];
  m.labels.forEach((a, i) => m.labels.slice(i + 1).forEach((b) => { if (overlap(a.box, b.box)) clash.push(`${a.name} / ${b.name}`); }));
  const outside = m.labels.filter((l) => !l.placed || l.box.x < 0 || l.box.y < 0 || l.box.x + l.box.w > m.width || l.box.y + l.box.h > m.height).map((l) => l.name);
  lines.push(line(clash.length === 0 && outside.length === 0, 'no name lies over another, and each lies inside the plan', clash.length || outside.length ? `over each other: ${clash.join('; ') || 'none'}; not placed: ${outside.join(', ') || 'none'}` : `${m.labels.length} names placed, ${m.width}x${m.height} at ${m.scalePxPerM} px a metre`));
  const routes = [...svg.matchAll(/<path class="route" data-route="([^"]*)" d="([^"]*)"/g)];
  const points = routes.reduce((n, r) => n + (r[2].match(/[ML]/g) || []).length, 0);
  const wantPoints = m.routes.wayIn.length + m.routes.sideRoom.length + m.routes.escape.length;
  lines.push(line(points === wantPoints && routes.length >= 2, 'the route on the plan is the layout\'s path, point for point', `${points} points drawn in ${routes.length} runs, ${wantPoints} in the layout's path`));
  const kinds = [...svg.matchAll(/<([a-zA-Z]+)[\s>]/g)].map((x) => x[1]);
  const allowed = new Set(['svg', 'title', 'rect', 'path', 'text']);
  const strangers = [...new Set(kinds.filter((k) => !allowed.has(k)))];
  const digitNames = names.filter((n) => /^\s*[\d.]+\s*$/.test(n));
  lines.push(line(strangers.length === 0 && digitNames.length === 0 && !/href=|url\(|data:image/.test(svg), 'the plan is flat shapes, the route and names: no picture under it, no grid, no cells, no rulers, no numbered squares', strangers.length ? `other things in it: ${strangers.join(', ')}` : `only ${[...new Set(kinds)].join(', ')}; no picture, no pattern, no number standing alone`));
  return lines;
}
