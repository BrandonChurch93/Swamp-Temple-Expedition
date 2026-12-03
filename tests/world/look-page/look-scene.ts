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
import { NO_TURN, type StandIn } from '../../../src/core/draw.ts';
import { strict } from '../../../src/core/page-config.ts';
import { hash01 } from '../../../src/core/random.ts';
import { cutBuildOf, fallTicks, type CutSlot } from '../../../src/scenes/cut.ts';
import { makeWorld } from '../../../src/walk/state.ts';
import { gatherSystems } from '../../../src/walk/systems.ts';
import { facts } from './look-facts.ts';
import { readLook } from '../../../src/world/look.ts';
import { LIGHT_VIEW, OutsideLook } from '../../../src/world/outside.ts';

/** The one diagnostic view the look draws: a light group alone. */
export const TESTSCENE_DIAGNOSTICS: readonly string[] = [LIGHT_VIEW];

/** The stand-in canopy of the tests: its own numbers, in metres. */
export const CANOPY = { cellM: 5, thickM: 1.2, underTopM: 2, openShare01: 0.22, towardSunM: 64, besideM: 28 };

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
      out.push({
        is: 'standin', part: `${unit}.canopy-stand-in-of-the-tests`, unit, standIn: true, piece: `${ix}.${iz}`,
        shape: { kind: 'box', size: [CANOPY.cellM, CANOPY.thickM, CANOPY.cellM] },
        pose: { p: [box.min[0] + (ix + 0.5) * CANOPY.cellM, y, box.min[2] + (iz + 0.5) * CANOPY.cellM], q: NO_TURN },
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
  const [sun, sky] = facts.lightGroups;
  const scene = new OutsideLook({
    seed, look, groups: { sun, sky }, directionToSun: facts.directionToSun, waterY: facts.waterY, covers: box,
    roundSides: config.engine.standInRoundSidesCount, exposure: look.exposure.byArea[first.area],
  });
  scene.setPicture({ ...picture, things: [...picture.things, ...canopyStandIns(seed, facts.sampleUnit, box)] });
  scene.setView(first.camera);
  // The still's tool picks the view and the light group through this: the page's own interface has no word for either yet.
  (window as unknown as Record<string, unknown>).lookSample = {
    views: names,
    preset,
    setView: (name: string) => {
      if (!Object.hasOwn(facts.views, name)) throw new Error(`"${name}" is not a view of the look sample. The views are: ${names.join(', ')}.`);
      scene.setView(facts.views[name].camera);
    },
    showAlone: (group: string | null) => scene.showAlone(group),
  };
  return scene;
}
