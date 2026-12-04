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
 * The places of the views that name one (`views.<view>.place`), and why for a place that cannot be read. A place
 * is the eyes of a walker for a still that sits beside no picture: `ofView` names a view with a camera of the
 * layout, and the walker stands at that camera's place in plan and looks straight ahead the way it looks; or `p` gives x
 * and z and `lookAt` a point of the world, each left out where the state's own walker gives it. A view that sits
 * beside a picture, and a view with a camera of the layout, is drawn from that camera and takes no place.
 * Nothing is handed on where no view names a place.
 */
function placesOf(views: Record<string, unknown>, cameras: Record<string, ViewCamera>, beside: readonly string[]): { places?: Record<string, ViewPlace>; placesWithout?: Record<string, string>; pairs?: Record<string, string> } {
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
      if (place.p !== undefined || place.lookAt !== undefined) placesWithout[view] = 'its `place` names `ofView` together with `p` or `lookAt`: it is the one or the others';
      else if (!of) placesWithout[view] = `its \`place\` names the view ${JSON.stringify(place.ofView)}, which has no camera of the layout`;
      else if (of.lookAt[0] === of.p[0] && of.lookAt[2] === of.p[2]) placesWithout[view] = `the camera of the view ${JSON.stringify(place.ofView)} looks straight up or down: it gives no heading`;
      else {
        places[view] = { at: [of.p[0], of.p[2]], look: { along: [of.lookAt[0] - of.p[0], of.lookAt[2] - of.p[2]] } };
        if (beside.includes(place.ofView as string) && pairs[place.ofView as string] === undefined) pairs[place.ofView as string] = view;
      }
    } else if (place.p !== undefined && !isPlan(place.p)) placesWithout[view] = 'the `p` of its `place` is not two numbers, x and z';
    else if (place.lookAt !== undefined && !isPoint(place.lookAt)) placesWithout[view] = 'the `lookAt` of its `place` is not three numbers';
    else if (place.p === undefined && place.lookAt === undefined) placesWithout[view] = 'its `place` names neither `ofView` nor `p` nor `lookAt`';
    else places[view] = { at: isPlan(place.p) ? [place.p[0], place.p[1]] : null, look: isPoint(place.lookAt) ? { point: [...place.lookAt] } : null };
  }
  return Object.keys(places).length + Object.keys(placesWithout).length === 0 ? {} : { places, placesWithout, ...(Object.keys(pairs).length ? { pairs } : {}) };
}

/**
 * The cameras of the views that have one in the layout, by the view's name, and for each view whose words name
 * a key and that has none, why. A view whose camera is no camera of the layout (the walker's own stills, the
 * film) is in neither list. And the states of the views that name one, with why for a `state` that cannot be read.
 * And the views whose still sits beside a picture (`views.<view>.beside` names a key of the config): their stills
 * draw no hands, no tools and no messages. A view beside none, and a view with no `beside`, keeps them.
 * And the places of the views that name one (placesOf, above).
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
  for (const [view, described] of Object.entries(views)) {
    if (!isRecord(described) || described.state === undefined) continue;
    const { state } = described;
    if (!isRecord(state)) statesWithout[view] = 'its `state` is no object with a preset and a tick';
    else if (typeof state.preset !== 'string' || state.preset === '') statesWithout[view] = 'its `state` names no preset';
    else if (typeof state.tick !== 'number' || !Number.isInteger(state.tick) || state.tick < 0) statesWithout[view] = `the tick of its \`state\` is ${JSON.stringify(state.tick)}, no whole number of 0 or more`;
    else states[view] = { preset: state.preset, tick: state.tick };
  }
  if (!isRecord(layout)) return { cameras, without, states, statesWithout, handsLeftOut, ...placesOf(views, cameras, handsLeftOut) };
  const keys = isRecord(config.keys) ? config.keys : {};
  const world = isRecord(config.world) && isRecord(config.world.layout) ? config.world.layout : {};
  const layoutPath = typeof world.path === 'string' ? world.path : '';
  if (layoutPath === '') return { cameras, without, states, statesWithout, handsLeftOut, ...placesOf(views, cameras, handsLeftOut) };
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
    cameras[view] = { key: named[1], area, p: [...p], lookAt: [...lookAt], vfovDeg };
  }
  return { cameras, without, states, statesWithout, handsLeftOut, ...placesOf(views, cameras, handsLeftOut) };
}
