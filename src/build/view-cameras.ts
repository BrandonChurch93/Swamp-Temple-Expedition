// The cameras of the judged views (the lead's note of 8:37 AM MT, Dec 3, 2026): a view of `views` whose
// `camera` reads "<the layout's file>, the camera of <key>" is drawn from the camera that world/layout.json
// carries for that key's picture: its place, the point it looks at and the height of its view. The build finds
// them here, by code, and hands them to the page (vite.config.ts, showcaseWorld); the page keeps no number of
// them. The rule is the one `npm run world` checks the layout by (tools/lib/world-core.mjs, findViewCamera):
// tests/core/view-cameras.test.mjs holds the two against each other for every view. Plain data in and out.
//
// With the cameras go the states (the lead's ruling of 10:04 AM MT, Dec 3, 2026): a view may name, in `state`,
// the preset and the tick its picture shows, and its still is drawn of the world at that state. Whether the
// preset is one of the page's, and built, only the page can say (src/capture/interface.ts, still).

import type { ViewCamera, ViewCameras, ViewPlace, ViewState } from '../core/view-camera.ts';

type Triple = [number, number, number];

const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const isPoint = (v: unknown): v is Triple => Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === 'number' && Number.isFinite(n));
const plain = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isPlan = (v: unknown): v is [number, number] => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number' && Number.isFinite(n));

/**
 * What a place takes from the layout by name, so that no number of the layout is written twice (the lead's note
 * n3043 of Dec 5, 2026, 3:31 PM MT, for the walker's still of the crossing): `pathStop` names an area and a stop
 * of its path (a whole number counted from 0, or "last"), and the walker stands there in plan; `lookAtSolid`
 * names an area and one of its solids, and he looks at that solid's centre. Either stands in place of `p` or of
 * `lookAt`, never beside it. A string says why one cannot be read.
 */
function ofLayout(place: Record<string, unknown>, layout: unknown): { at: [number, number] | null; point: Triple | null } | string {
  const areas = isRecord(layout) && Array.isArray(layout.areas) ? layout.areas.filter(isRecord) : [];
  const areaOf = (id: unknown) => areas.find((area) => String(area.id) === String(id));
  let at: [number, number] | null = null;
  let point: Triple | null = null;
  if (place.pathStop !== undefined) {
    const { pathStop } = place;
    if (place.p !== undefined) return 'its `place` names `pathStop` together with `p`: it is the one or the other';
    if (!isRecord(pathStop) || pathStop.area === undefined) return 'the `pathStop` of its `place` is no object with an area and a stop';
    const area = areaOf(pathStop.area);
    if (!area) return `the \`pathStop\` of its \`place\` names the area ${JSON.stringify(pathStop.area)}, which the layout does not have`;
    const path = Array.isArray(area.path) ? area.path : [];
    const stop = pathStop.stop === 'last' ? path.length - 1 : pathStop.stop;
    const stood: unknown = typeof stop === 'number' && Number.isInteger(stop) && stop >= 0 ? path[stop] : undefined;
    if (!isRecord(stood) || !isPoint(stood.p)) return `the \`pathStop\` of its \`place\` names the stop ${JSON.stringify(pathStop.stop)} of the path of area ${JSON.stringify(pathStop.area)}, which that path does not have (a whole number from 0, or "last")`;
    at = [stood.p[0], stood.p[2]];
  }
  if (place.lookAtSolid !== undefined) {
    const { lookAtSolid } = place;
    if (place.lookAt !== undefined) return 'its `place` names `lookAtSolid` together with `lookAt`: it is the one or the other';
    if (!isRecord(lookAtSolid) || lookAtSolid.area === undefined || typeof lookAtSolid.name !== 'string') return 'the `lookAtSolid` of its `place` is no object with an area and a name';
    const area = areaOf(lookAtSolid.area);
    if (!area) return `the \`lookAtSolid\` of its \`place\` names the area ${JSON.stringify(lookAtSolid.area)}, which the layout does not have`;
    const found = (Array.isArray(area.solids) ? area.solids : []).filter((solid) => isRecord(solid) && solid.name === lookAtSolid.name);
    const [solid] = found;
    if (found.length !== 1 || !isRecord(solid) || !isPoint(solid.centre)) return `the \`lookAtSolid\` of its \`place\` names ${JSON.stringify(lookAtSolid.name)} in area ${JSON.stringify(lookAtSolid.area)}: ${found.length === 1 ? 'that solid has no centre' : `${found.length} solids of that area have the name`}`;
    point = [...solid.centre];
  }
  return { at, point };
}

/**
 * The places of the views that name one (`views.<view>.place`), and why for a place that cannot be read. A place
 * is the eyes of a walker for a still that sits beside no picture: `ofView` names a view with a camera of the
 * layout, and the walker stands at that camera's place in plan and looks straight ahead the way it looks; or `p` gives x
 * and z and `lookAt` a point of the world, each left out where the state's own walker gives it; or `pathStop` and
 * `lookAtSolid` name the same two in the layout (ofLayout, above). A view that sits
 * beside a picture, and a view with a camera of the layout, is drawn from that camera and takes no place.
 * Nothing is handed on where no view names a place.
 */
function placesOf(views: Record<string, unknown>, cameras: Record<string, ViewCamera>, beside: readonly string[], layout: unknown = null): { places?: Record<string, ViewPlace>; placesWithout?: Record<string, string>; pairs?: Record<string, string> } {
  const places: Record<string, ViewPlace> = {};
  const placesWithout: Record<string, string> = {};
  // A view beside a picture whose camera gives a walker's still its place is one of a pair with that still.
  const pairs: Record<string, string> = {};
  for (const [view, described] of Object.entries(views)) {
    if (!isRecord(described) || described.place === undefined) continue;
    const { place } = described;
    if (!isRecord(place)) placesWithout[view] = 'its `place` is no object';
    else if (beside.includes(view) || cameras[view]) placesWithout[view] = 'it is drawn from a camera of the layout, beside its picture: such a view takes no `place`';
    else if (place.ofView !== undefined) {
      const of = typeof place.ofView === 'string' ? cameras[place.ofView] : undefined;
      if (place.p !== undefined || place.lookAt !== undefined || place.pathStop !== undefined || place.lookAtSolid !== undefined) placesWithout[view] = 'its `place` names `ofView` together with `p`, `pathStop`, `lookAt` or `lookAtSolid`: it is the one or the others';
      else if (!of) placesWithout[view] = `its \`place\` names the view ${JSON.stringify(place.ofView)}, which has no camera of the layout`;
      else if (of.lookAt[0] === of.p[0] && of.lookAt[2] === of.p[2]) placesWithout[view] = `the camera of the view ${JSON.stringify(place.ofView)} looks straight up or down: it gives no heading`;
      else {
        places[view] = { at: [of.p[0], of.p[2]], look: { along: [of.lookAt[0] - of.p[0], of.lookAt[2] - of.p[2]] } };
        if (beside.includes(place.ofView as string) && pairs[place.ofView as string] === undefined) pairs[place.ofView as string] = view;
      }
    } else if (place.p !== undefined && !isPlan(place.p)) placesWithout[view] = 'the `p` of its `place` is not two numbers, x and z';
    else if (place.lookAt !== undefined && !isPoint(place.lookAt)) placesWithout[view] = 'the `lookAt` of its `place` is not three numbers';
    else {
      const read = ofLayout(place, layout);
      if (typeof read === 'string') placesWithout[view] = read;
      else {
        const at: [number, number] | null = read.at ?? (isPlan(place.p) ? [place.p[0], place.p[1]] : null);
        const point: Triple | null = read.point ?? (isPoint(place.lookAt) ? [...place.lookAt] : null);
        if (at === null && point === null) placesWithout[view] = 'its `place` names neither `ofView` nor `p` nor `pathStop` nor `lookAt` nor `lookAtSolid`';
        else places[view] = { at, look: point ? { point } : null };
      }
    }
  }
  return Object.keys(places).length + Object.keys(placesWithout).length === 0 ? {} : { places, placesWithout, ...(Object.keys(pairs).length ? { pairs } : {}) };
}

/** A place so many metres further from the point it looks at, on the line through the two. */
/**
 * The box of each unit that an area of the layout names as its own, for the order in which a visitor's page asks
 * for the models (ViewCameras.unitBoxes). An area without a unit or without a whole box gives none.
 */
export function unitBoxes(layout: unknown): Record<string, { min: Triple; max: Triple }> {
  const boxes: Record<string, { min: Triple; max: Triple }> = {};
  for (const area of isRecord(layout) && Array.isArray(layout.areas) ? layout.areas.filter(isRecord) : []) {
    const bounds = area.bounds;
    if (typeof area.unit !== 'string' || area.unit === '' || !isRecord(bounds) || !isPoint(bounds.min) || !isPoint(bounds.max)) continue;
    const { min, max } = bounds;
    const has = Object.hasOwn(boxes, area.unit) ? boxes[area.unit] : null;
    boxes[area.unit] = has === null
      ? { min: [min[0], min[1], min[2]], max: [max[0], max[1], max[2]] }
      : { min: [Math.min(has.min[0], min[0]), Math.min(has.min[1], min[1]), Math.min(has.min[2], min[2])], max: [Math.max(has.max[0], max[0]), Math.max(has.max[1], max[1]), Math.max(has.max[2], max[2])] };
  }
  return boxes;
}

function stoodBack(p: Triple, lookAt: Triple, metres: number): Triple {
  const away: Triple = [p[0] - lookAt[0], p[1] - lookAt[1], p[2] - lookAt[2]];
  const length = Math.hypot(...away);
  return [p[0] + (away[0] / length) * metres, p[1] + (away[1] / length) * metres, p[2] + (away[2] / length) * metres];
}

/**
 * The cameras of the views that have one in the layout, by the view's name, and for each view whose words name
 * a key and that has none, why. A view whose camera is no camera of the layout (the walker's own stills, the
 * film) is in neither list. And the states of the views that name one, with why for a `state` that cannot be read.
 * And the views whose still sits beside a picture (`views.<view>.beside` names a key of the config): their stills
 * draw no hands, no tools and no messages. A view beside none, and a view with no `beside`, keeps them.
 * And the places of the views that name one (placesOf, above). And the unit of each view beside no picture.
 */
export function viewCameras(config: unknown, layout: unknown): ViewCameras {
  const cameras: Record<string, ViewCamera> = {};
  const without: Record<string, string> = {};
  const states: Record<string, ViewState> = {};
  const statesWithout: Record<string, string> = {};
  const handsLeftOut: string[] = [];
  if (!isRecord(config)) return { cameras, without, states, statesWithout, handsLeftOut };
  const views = isRecord(config.views) ? config.views : {};
  // A still that sits beside a picture is made as the picture was made (kit/04-LOOK.md, 4. The lens and camera;
  // kit/02-SUBJECT.md, "The walker's hands, the tools and the messages are not drawn in a still that sits beside
  // a scene picture, since the pictures have none"). The view's own `beside` decides, by the keys of the config:
  // no name of a view or of a unit stands here.
  const pictures = isRecord(config.keys) ? config.keys : {};
  for (const [view, described] of Object.entries(views)) {
    const beside = isRecord(described) ? described.beside : undefined;
    if (typeof beside === 'string' && Object.hasOwn(pictures, beside) && isRecord(pictures[beside])) handsLeftOut.push(view);
  }
  // A still beside no picture shows the things of its view's own unit held up, where that unit's folder knows how
  // (`heldUp` of its drawing, src/core/draw.ts): the unit each such view names, by the view. No name of a view or
  // of a unit stands here either.
  const units: Record<string, string> = {};
  for (const [view, described] of Object.entries(views)) {
    if (!isRecord(described) || handsLeftOut.includes(view)) continue;
    if (typeof described.beside === 'string' && typeof described.unit === 'string' && described.unit !== '') units[view] = described.unit;
  }
  const own = Object.keys(units).length ? { ownUnits: units } : {};
  for (const [view, described] of Object.entries(views)) {
    if (!isRecord(described) || described.state === undefined) continue;
    const { state } = described;
    if (!isRecord(state)) statesWithout[view] = 'its `state` is no object with a preset and a tick';
    else if (typeof state.preset !== 'string' || state.preset === '') statesWithout[view] = 'its `state` names no preset';
    else if (typeof state.tick !== 'number' || !Number.isInteger(state.tick) || state.tick < 0) statesWithout[view] = `the tick of its \`state\` is ${JSON.stringify(state.tick)}, no whole number of 0 or more`;
    else states[view] = { preset: state.preset, tick: state.tick };
  }
  if (!isRecord(layout)) return { cameras, without, states, statesWithout, handsLeftOut, ...own, ...placesOf(views, cameras, handsLeftOut) };
  const keys = isRecord(config.keys) ? config.keys : {};
  const world = isRecord(config.world) && isRecord(config.world.layout) ? config.world.layout : {};
  const layoutPath = typeof world.path === 'string' ? world.path : '';
  if (layoutPath === '') return { cameras, without, states, statesWithout, handsLeftOut, ...own, ...placesOf(views, cameras, handsLeftOut, layout) };
  const ofKey = new RegExp(`^${plain(layoutPath)}, the camera of (\\S+)$`);
  const all = (Array.isArray(layout.areas) ? layout.areas : []).flatMap((area) =>
    isRecord(area) && Array.isArray(area.cameras) ? area.cameras.filter(isRecord).map((camera) => ({ area: String(area.id), camera })) : [],
  );
  for (const [view, described] of Object.entries(views)) {
    const named = isRecord(described) ? String(described.camera ?? '').match(ofKey) : null;
    if (!named) continue;
    const key = keys[named[1]];
    if (!isRecord(key)) {
      without[view] = `it names the picture ${named[1]}, which is no key of the config`;
      continue;
    }
    const found = all.filter(({ camera }) => camera.picture === key.now || camera.picture === key.file);
    if (found.length !== 1) {
      without[view] = found.length === 0 ? `no camera of the layout carries the picture of ${named[1]}` : `${found.length} cameras of the layout carry the picture of ${named[1]}`;
      continue;
    }
    const { area, camera } = found[0];
    const { p, look_at: lookAt, vfov_deg: vfovDeg } = camera;
    if (!isPoint(p) || !isPoint(lookAt) || p.every((n, i) => n === lookAt[i]) || !(typeof vfovDeg === 'number' && vfovDeg > 0 && vfovDeg < 180)) {
      without[view] = `the camera of ${named[1]} in area ${area} lacks a place, a point it looks at or a height of its view`;
      continue;
    }
    // The eye set back (`views.<view>.setBackM`; the lead's note n3043, Dec 5, 2026, 3:31 PM MT): the camera of
    // the layout stands where its picture was solved from; a view may stand so many metres further off on the
    // same line of sight, away from the point it looks at, and look at the same point with the same height of view.
    const back = isRecord(described) ? described.setBackM : undefined;
    if (back !== undefined && !(typeof back === 'number' && Number.isFinite(back) && back > 0)) {
      without[view] = `its \`setBackM\` is ${JSON.stringify(back)}, no number of metres above 0`;
      continue;
    }
    cameras[view] = back === undefined
      ? { key: named[1], area, p: [...p], lookAt: [...lookAt], vfovDeg }
      : { key: named[1], area, p: stoodBack(p, lookAt, back), lookAt: [...lookAt], vfovDeg, setBackM: back };
    // SCRATCH, A TRIAL THAT NEVER LANDS (the deputy's note n4839 of Dec 13, 2026, 6:09 PM MT, on the lead's ruling
    // FF4): a view may name a camera of its own in `scratchCamera` ({ p, lookAt, vfovDeg }), which stands in place of
    // the layout's for that view alone. Nothing of the layout is changed and no other view reads the key.
    const scratch = isRecord(described) && isRecord(described.scratchCamera) ? described.scratchCamera : undefined;
    if (scratch && isPoint(scratch.p) && isPoint(scratch.lookAt) && typeof scratch.vfovDeg === 'number') cameras[view] = { key: named[1], area, p: [...scratch.p], lookAt: [...scratch.lookAt], vfovDeg: scratch.vfovDeg };
  }
  const found = { cameras, without, states, statesWithout, handsLeftOut, ...own, ...placesOf(views, cameras, handsLeftOut, layout) };
  // SCRATCH, the same trial: the walker whose carried light lights the scratch still stands where he stands for the
  // view `scratchCamera.lightAsView` names (that view's pair, lightWalkerOf), so that the light is not moved with the camera.
  for (const [view, described] of Object.entries(views)) {
    const scratch = isRecord(described) && isRecord(described.scratchCamera) ? described.scratchCamera : undefined;
    const as = scratch && typeof scratch.lightAsView === 'string' ? found.pairs?.[scratch.lightAsView] : undefined;
    if (as !== undefined && found.pairs) found.pairs[view] = as;
  }
  return found;
}
