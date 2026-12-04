// The light the walker carries, in the stills that sit beside a picture (kit/04-LOOK.md, 4. The lens and camera,
// and "it lights from where it is"; the lead's note n2190, Dec 4, 2026, 12:56 AM MT): over every such view of the
// config, in the world as the folders hand it in. Where the lantern is not on the walker in the view's state, the
// light is at the lantern where the state has it; where he carries it, the camera is taken as his eyes, and the
// light keeps one offset from the camera in every view, whatever floor lies under the camera in plan. But in a
// view whose camera is low, one of a pair with a walker's still, the camera is not his eyes: there the light stands
// where the walker's still of the pair has it, and no light stands under the top of the floor under it (the lead's
// note n2205, Dec 4, 2026, 1:08 AM MT, points 4 and 5).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { viewCameras } from '../../src/build/view-cameras.ts';
import { START_PRESET } from '../../src/capture/presets.ts';
import { walkSeam } from '../../src/capture/walked.ts';
import { gatherDrawings, gatherHandsSlots, WorldRun } from '../../src/capture/world.ts';
import { eyesLookingAt, lightWalkerOf } from '../../src/core/view-camera.ts';
import type { TickInputs, WorldState } from '../../src/walk/contract.ts';
import { facing, headingOf, inside, topOf, yawOf } from '../../src/walk/geometry.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { floorAt, makeWorld, movingOf } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';

const ROOT = resolve(__dirname, '..', '..');
const CONFIG = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8'));
const LAYOUT = JSON.parse(readFileSync(resolve(ROOT, ...CONFIG.world.layout.path.split('/')), 'utf8'));
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, gatherSystems());
const views = viewCameras(CONFIG, LAYOUT);
const seam = walkSeam(world, gatherDrawings(), { roundSides: CONFIG.engine.standInRoundSidesCount, handsSlots: gatherHandsSlots(), viewCameras: views });

/** How far to the side and how much higher the eyes of the second asking are: the test's own numbers. */
const FAR_M = 1000;
const HIGH_M = 3;

/** Each still that sits beside a picture: its state, its camera as eyes, and the picture as the still asks for it. */
const stills = (views.handsLeftOut ?? []).map((view) => {
  const camera = views.cameras[view];
  const state = views.states[view] ?? { preset: START_PRESET, tick: 0 };
  const run = new WorldRun<WorldState, TickInputs>(seam, sources.config.seed, state.preset, sources.config.clock.tickHz);
  run.goTo(state.tick);
  const eyes = eyesLookingAt(camera.p, camera.lookAt);
  const standing = lightWalkerOf(views, view, eyes, yawOf(eyes.q), headingOf);
  const picture = seam.picture(run.state, { hands: true, standing });
  const [fx, fz] = facing(standing.yawDeg);
  const at = picture.carriedLight ?? null;
  // The light's place from the camera, in the camera's own turn about y: to its right, up, and ahead of it.
  const d = at === null ? null : [at[0] - camera.p[0], at[1] - camera.p[1], at[2] - camera.p[2]];
  const offset = d === null ? null : { right: -d[0] * fz + d[2] * fx, up: d[1], ahead: d[0] * fx + d[2] * fz };
  // The same walker with his eyes 3 m higher, far out where the ground has no floor at all.
  const away = { ...standing, x: standing.x + FAR_M, eyesY: (standing.eyesY ?? camera.p[1]) + HIGH_M };
  // The top of the floor and of the water under the light in plan, in this state: the ground's and what moves.
  const moving = movingOf(world, run.state);
  const floorUnder = at === null ? null : floorAt({ floors: [...world.ground.floors, ...moving.flatMap((m) => m.moving.floors)] }, at[0], at[2]);
  const waterTops = at === null ? [] : [...world.ground.waters, ...moving.flatMap((m) => m.moving.waters)].filter((w) => inside(w.shape, at[0], at[2])).map((w) => topOf(w.shape));
  const waterUnder = waterTops.length ? Math.max(...waterTops) : null;
  // The walker's still of the pair, where the view is one of a pair: its light, made as that still is made.
  const pair = views.pairs?.[view];
  const pairPlace = pair === undefined ? undefined : views.places?.[pair];
  const pairState = pair === undefined ? undefined : views.states[pair];
  let pairLight: readonly number[] | null | undefined;
  if (pair !== undefined && pairPlace && pairState && pairPlace.at && pairPlace.look && 'along' in pairPlace.look) {
    const pairRun = new WorldRun<WorldState, TickInputs>(seam, sources.config.seed, pairState.preset, sources.config.clock.tickHz);
    pairRun.goTo(pairState.tick);
    pairLight = seam.picture(pairRun.state, { stood: { x: pairPlace.at[0], z: pairPlace.at[1], yawDeg: headingOf(pairPlace.look.along[0], pairPlace.look.along[1]) } }).carriedLight ?? null;
  }
  const moved = seam.picture(run.state, { hands: true, standing: away }).carriedLight ?? null;
  return { view, state, camera, standing, picture, byState: seam.picture(run.state).carriedLight, at, offset, moved, noFloorAway: floorAt(world.ground, away.x, away.z) === null, floorUnder, waterUnder, pair, pairState, pairLight };
});

describe('the carried light in the stills that sit beside a picture', () => {
  it('stands in every one of them, and the picture says how its place was found', () => {
    expect(stills.length).toBeGreaterThan(0);
    for (const s of stills) {
      expect(s.at, s.view).not.toBeNull();
      expect(['state', 'eyes', 'stands'], s.view).toContain(s.picture.carriedBy);
    }
    // Both ways are in the config's views: a state in which the lantern still hangs, and states in which he carries it.
    expect(stills.some((s) => s.picture.carriedBy === 'state')).toBe(true);
    expect(stills.filter((s) => s.picture.carriedBy === 'eyes').length).toBeGreaterThan(1);
  });

  it('is at the lantern where the state has it, where the lantern is not on the walker', () => {
    for (const s of stills.filter((one) => one.picture.carriedBy === 'state')) expect(s.at, s.view).toEqual(s.byState);
  });

  it('keeps one offset from the camera, within a millimetre, in every view where he carries it, and goes with the eyes alone: also where no floor lies under them', () => {
    const carried = stills.filter((s) => s.picture.carriedBy === 'eyes');
    const [first] = carried;
    for (const s of carried) {
      expect(Math.abs(s.offset!.right - first.offset!.right), `${s.view}: to the right`).toBeLessThan(0.001);
      expect(Math.abs(s.offset!.up - first.offset!.up), `${s.view}: up`).toBeLessThan(0.001);
      expect(Math.abs(s.offset!.ahead - first.offset!.ahead), `${s.view}: ahead`).toBeLessThan(0.001);
    }
    // It goes with the eyes and with nothing under them: eyes moved far out over no floor, and higher, take it along.
    for (const s of carried) {
      expect(s.noFloorAway, s.view).toBe(true);
      expect(s.moved, s.view).not.toBeNull();
      expect(Math.abs(s.moved![0] - s.at![0] - FAR_M), `${s.view}: moved along x`).toBeLessThan(0.001);
      expect(Math.abs(s.moved![1] - s.at![1] - HIGH_M), `${s.view}: moved up`).toBeLessThan(0.001);
      expect(Math.abs(s.moved![2] - s.at![2]), `${s.view}: moved along z`).toBeLessThan(0.001);
    }
  });
});

describe('the carried light in a view whose camera is low: one of a pair with a walker\'s still', () => {
  const low = stills.filter((s) => s.pair !== undefined);

  it('stands where the walker\'s still of the pair has it: one state, one tick, one place of the light for both stills', () => {
    expect(low.length).toBeGreaterThan(0);
    for (const s of low) {
      expect(s.pairState, `${s.view}: the state of ${s.pair}`).toEqual(views.states[s.view]);
      // Where the pair's lantern is on the walker, the camera is not his eyes: he stands on the floor at its place.
      if (s.picture.carriedBy !== 'state') expect(s.picture.carriedBy, s.view).toBe('stands');
      expect(s.pairLight, `${s.view}: the light of ${s.pair}`).not.toBeUndefined();
      expect(s.at, `${s.view} and ${s.pair}`).toEqual(s.pairLight);
    }
    expect(low.some((s) => s.picture.carriedBy === 'stands')).toBe(true);
    // And no view that is one of no pair is lit that way.
    for (const s of stills.filter((one) => one.pair === undefined)) expect(s.picture.carriedBy, s.view).not.toBe('stands');
  });

  it('and over all the stills beside a picture no light stands under the top of the floor that lies under it in plan', () => {
    for (const s of stills) {
      expect(s.floorUnder, `${s.view}: a floor under the light`).not.toBeNull();
      expect(s.at![1], `${s.view}: the light at y ${s.at![1]} over the floor's top at y ${s.floorUnder}`).toBeGreaterThan(s.floorUnder!);
    }
  });
});

/** For the mail of the thirteen lines: one line a view, printed where the run asks for it. */
if (process.env.CARRIED_LINES) for (const s of stills) console.log(`${s.view}: preset ${s.state.preset}, tick ${s.state.tick}, camera ${JSON.stringify(s.camera.p)}, light ${JSON.stringify(s.at?.map((n) => Number(n.toFixed(3))))}, by ${s.picture.carriedBy}${s.offset && s.picture.carriedBy === 'eyes' ? `, from the camera: right ${s.offset.right.toFixed(3)}, up ${s.offset.up.toFixed(3)}, ahead ${s.offset.ahead.toFixed(3)}` : ''}${s.pair ? `, as in ${s.pair}` : ''}, the floor's top under it ${s.floorUnder === null ? 'none' : s.floorUnder.toFixed(3)}${s.waterUnder === null ? '' : `, the water's top there ${s.waterUnder.toFixed(3)}${s.at && s.at[1] < s.waterUnder ? ': THE LIGHT IS UNDER THE WATER\'S TOP' : ''}`}`);
