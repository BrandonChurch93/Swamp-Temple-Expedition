// The look sample's own scene for stills (tests/world/look-page/vite.config.ts hands it over where src/main.ts
// asks for the heavy test scene): the grey stand-ins of the world at the look sample's preset, under the look
// of the outside (src/world/outside.ts), seen from the camera of a judged view. Nothing here ships.
//
// The canopy here is a stand-in of the tests only: flat grey slabs placed by the seed with gaps between them,
// so that the sun's light has something to be cut by until the canopy of the unit stands. Its numbers are this
// file's own and no part of the look.
import { page } from 'virtual:showcase-facts';
import { sources } from 'virtual:showcase-world';
import { LOOK_SAMPLE_AFTER } from '../../../src/capture/presets.ts';
import { seamFrom } from '../../../src/capture/walked.ts';
import { gatherDrawings, gatherRigSlots } from '../../../src/capture/world.ts';
import { NO_TURN, turnAboutY, type StandIn } from '../../../src/core/draw.ts';
import { strict } from '../../../src/core/page-config.ts';
import { hash01 } from '../../../src/core/random.ts';
import { cutBuildOf, fallTicks, type CutSlot } from '../../../src/scenes/cut.ts';
import { makeWorld } from '../../../src/walk/state.ts';
import { gatherSystems } from '../../../src/walk/systems.ts';
import { facts } from './look-facts.ts';
import { readLook } from '../../../src/world/look.ts';
import { LIGHT_VIEW, OutsideLook, type Worn } from '../../../src/world/outside.ts';
import { shoreFeet } from '../../../src/world/shore.ts';

/** The one diagnostic view the look draws: a light group alone. */
export const TESTSCENE_DIAGNOSTICS: readonly string[] = [LIGHT_VIEW];

/** The stand-in canopy of the tests: its own numbers, in metres. */
export const CANOPY = { cellM: 2, thickM: 0.25, underTopM: 2, openShare01: 0.14, towardSunM: 80, besideM: 40, shiftShare01: 0.9, sizeShare: [0.75, 1.6], turnDegrees: 90 };

/** Where the tests put the carried light and the rings, in metres from the camera of the view: to its left, above it, ahead of it. */
export const LANTERN_AT = { leftM: 0.9, upM: 0.6, aheadM: 0.2 };
/** The rings of the tests: the walker's, one every `everySeconds` from `fromSeconds` on beside the boardwalk, and a stone that lands at `stoneSeconds`. */
export const RINGS = { walker: { leftM: 1.6, aheadM: 4, everySeconds: 0.8, fromSeconds: -4, untilSeconds: 8, strength: 0.45 }, stone: { leftM: -2.2, aheadM: 8, atSeconds: 2, strength: 1 } };

/** What the still's tool picked last: the view, the depth under the surface (or null), the group shown alone (or null). */
const chosen: { view: string | null; underM: number | null; alone: string | null; plain: boolean } = { view: null, underM: null, alone: null, plain: false };

/** The view under the surface of the tests: how steeply the eye looks up (rise over run) and the height of the view in degrees. */
export const UNDER = { upSlope: 0.45, heightDegrees: 70 };

/**
 * The surfaces the stand-ins wear in the tests, until the built shapes of the unit name their own: a word of the
 * part's id, the material of the look file, and how the grain runs. The first row whose word the id holds is taken;
 * a part no row names stays the plain grey of a stand-in. The table is this file's own and no part of the look.
 */
export const WORN: readonly (readonly [string, string, Worn['grain']])[] = [
  ['canopy-stand-in', 'canopy-leaf', 'up'],
  ['trunk', 'swamp-trunk-bark', 'long'],
  ['branch', 'swamp-trunk-bark', 'long'],
  ['vine', 'leafy-door-vines', 'long'],
  ['boardwalk', 'dock-and-boardwalk-wood', 'across'],
  ['dock', 'dock-and-boardwalk-wood', 'across'],
  ['plank', 'dock-and-boardwalk-wood', 'long'],
  ['post', 'dock-and-boardwalk-wood', 'long'],
  ['bed', 'silt-floor', 'up'],
  ['head', 'causeway-head-stone-pitted-with-lichen', 'up'],
  ['kerb', 'mossy-kerb-stone', 'up'],
  ['plinth', 'causeway-paving', 'up'],
  ['flight', 'causeway-paving', 'up'],
  ['causeway', 'causeway-paving', 'up'],
];

/** The surface a stand-in wears in the tests, by the table above. */
export function wornBy(thing: StandIn): Worn | null {
  const row = WORN.find(([word]) => thing.part.includes(word));
  return row ? { name: row[1], grain: row[2] } : null;
}

type Box = { min: [number, number, number]; max: [number, number, number] };

/** The box the stand-in canopy lies over: the outside, and on toward the sun, so that no light comes in under its edge. */
export function canopyBox(covers: Box, directionToSun: readonly number[]): Box {
  const min: [number, number, number] = [...covers.min];
  const max: [number, number, number] = [...covers.max];
  if (directionToSun[2] < 0) min[2] -= CANOPY.towardSunM; else max[2] += CANOPY.towardSunM;
  if (directionToSun[0] < 0) min[0] -= CANOPY.besideM; else max[0] += CANOPY.besideM;
  return { min, max };
}

/** The slabs of the stand-in canopy, from the seed: a cell is a slab or a gap. */
export function canopyStandIns(seed: number, unit: string, box: Box): StandIn[] {
  const out: StandIn[] = [];
  const y = box.max[1] - CANOPY.underTopM;
  const nx = Math.ceil((box.max[0] - box.min[0]) / CANOPY.cellM);
  const nz = Math.ceil((box.max[2] - box.min[2]) / CANOPY.cellM);
  for (let iz = 0; iz < nz; iz += 1) {
    for (let ix = 0; ix < nx; ix += 1) {
      if (hash01(seed, ix, iz, 7) < CANOPY.openShare01) continue;
      const size = (k: number) => CANOPY.sizeShare[0] + (CANOPY.sizeShare[1] - CANOPY.sizeShare[0]) * hash01(seed, ix, iz, k);
      const shift = (k: number) => (hash01(seed, ix, iz, k) - 0.5) * CANOPY.shiftShare01;
      out.push({
        is: 'standin', part: `${unit}.canopy-stand-in-of-the-tests`, unit, standIn: true, piece: `${ix}.${iz}`,
        // No slab lies in line with its neighbours: a straight row of slabs casts one flat sheet of shadow into the fog,
        // which no canopy of leaves does. Each is shifted, sized and turned by the seed.
        shape: { kind: 'box', size: [CANOPY.cellM * size(1), CANOPY.thickM, CANOPY.cellM * size(2)] },
        pose: {
          p: [box.min[0] + (ix + 0.5 + shift(3)) * CANOPY.cellM, y + CANOPY.thickM * 2 * shift(4), box.min[2] + (iz + 0.5 + shift(5)) * CANOPY.cellM],
          q: turnAboutY(CANOPY.turnDegrees * hash01(seed, ix, iz, 6)),
        },
      });
    }
  }
  return out;
}

export function createTestScene(seed: number, _numbers: unknown): OutsideLook {
  const config = strict(page.config);
  const look = readLook(facts.look, facts.lightGroups, facts.areaIds);
  const seam = seamFrom(sources, gatherSystems(), gatherDrawings(), config, gatherRigSlots());
  const names = Object.keys(facts.views);
  const first = facts.views[names[0]];
  const after = `${facts.sampleUnit}.${LOOK_SAMPLE_AFTER}`;
  const preset = seam.presetBuilt(after) ? after : facts.sampleUnit;
  const state = seam.make(seed, preset) as { slots: Record<string, Record<string, unknown>> };
  if (preset !== after) {
    // The preset of the sample after the walker's work is not built yet. The judged views are taken with the vine
    // curtain cut and its pieces on the planks (views, boardwalk.look): until the preset stands, the unit's own slot is
    // put into that state here, by the unit's own numbers.
    console.warn(`look sample: the preset ${after} is not built (${String(seam.presetLacks(after))}); the world stands at the preset ${preset} with every cut of the unit done.`);
    const world = makeWorld(sources, gatherSystems());
    const slot = state.slots[facts.sampleUnit];
    for (const [key, value] of Object.entries(slot)) {
      if (value && typeof value === 'object' && 'cut' in value && 'fallenTicks' in value) {
        const done: CutSlot = { cut: true, swings: cutBuildOf(sources, facts.sampleUnit).swings, swinging: false, fallenTicks: fallTicks(world, facts.sampleUnit) };
        slot[key] = done;
      }
    }
  }
  const picture = seam.picture(state);
  const box = canopyBox(facts.covers, facts.directionToSun);
  const [sun, sky, , lantern] = facts.lightGroups;
  const scene = new OutsideLook({
    seed, look, groups: { sun, sky, lantern }, directionToSun: facts.directionToSun, waterY: facts.waterY, covers: box, around: facts.around,
    roundSides: config.engine.standInRoundSidesCount, exposure: look.exposure.byArea[first.area],
    shore: shoreFeet(facts.shoreLayout, look.water.weedShoreUnderM, look.water.weedShoreRiseM),
  });
  // From a view's camera: the place of the carried light and of the rings on the water, by the tests' own numbers.
  const dress = (camera: { p: readonly number[]; lookAt: readonly number[] }, lit: boolean) => {
    const ahead = [camera.lookAt[0] - camera.p[0], camera.lookAt[2] - camera.p[2]];
    const len = Math.hypot(ahead[0], ahead[1]);
    const f = [ahead[0] / len, ahead[1] / len];
    const left = [f[1], -f[0]];
    const at = (leftM: number, aheadM: number): [number, number] => [camera.p[0] + left[0] * leftM + f[0] * aheadM, camera.p[2] + left[1] * leftM + f[1] * aheadM];
    const lamp = at(LANTERN_AT.leftM, LANTERN_AT.aheadM);
    scene.setLantern(lit ? [lamp[0], camera.p[1] + LANTERN_AT.upM, lamp[1]] : null);
    const rings = [];
    const w = RINGS.walker;
    const [wx, wz] = at(w.leftM, w.aheadM);
    for (let t = w.fromSeconds; t < w.untilSeconds; t += w.everySeconds) rings.push({ x: wx, z: wz, bornSeconds: t, strength: w.strength });
    const [sx, sz] = at(RINGS.stone.leftM, RINGS.stone.aheadM);
    rings.push({ x: sx, z: sz, bornSeconds: RINGS.stone.atSeconds, strength: RINGS.stone.strength });
    scene.setRings(rings);
  };
  scene.setPicture({ ...picture, things: [...picture.things, ...canopyStandIns(seed, facts.sampleUnit, box)] }, chosen.plain ? undefined : wornBy);
  // The still's tool picks the view and the light group through this: the page's own interface has no word for either
  // yet. What it picked is kept beside the scene, because the page makes the scene anew for every take it loads.
  const apply = () => {
    const name = chosen.view ?? names[0];
    if (!Object.hasOwn(facts.views, name)) throw new Error(`"${name}" is not a view of the look sample. The views are: ${names.join(', ')}.`);
    const c = facts.views[name].camera;
    if (chosen.underM === null) scene.setView(c);
    else {
      // Under the surface the eye looks a little upward, so that the surface overhead and its bright window are in the picture.
      const reach = Math.hypot(c.lookAt[0] - c.p[0], c.lookAt[2] - c.p[2]);
      scene.setView({ p: [c.p[0], facts.waterY - chosen.underM, c.p[2]], lookAt: [c.lookAt[0], facts.waterY - chosen.underM + reach * UNDER.upSlope, c.lookAt[2]], heightDegrees: UNDER.heightDegrees });
    }
    dress(c, true);
    scene.showAlone(chosen.alone);
  };
  apply();
  (window as unknown as Record<string, unknown>).lookSample = {
    views: names,
    preset,
    setView: (name: string) => { chosen.view = name; chosen.underM = null; apply(); },
    // A view's camera put under the water's surface by so many metres, looking a little upward: the look under the surface.
    setUnder: (name: string, depthM: number) => { chosen.view = name; chosen.underM = depthM; apply(); },
    showAlone: (group: string | null) => { chosen.alone = group; apply(); },
  };
  return scene;
}
