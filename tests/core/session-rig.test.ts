// In a session the eyes are the wearer's own: the device gives the head over the floor, and three lays it on the
// rig the picture names (src/core/standins.ts, show: the session's rig is placed from `picture.rig`; drawInSession:
// the device's head pose of the frame is laid on that rig). Under a low roof the walk lays the state's head lower
// and writes the amount in the state (src/walk/contract.ts, WalkerPart.sunkM: "a headset's own rig is lowered by
// this much by the engine"; src/walk/state.ts, sunkOf). The state's `walker.rig.p` stays the point on the floor.
// So the rig of the PICTURE is what the engine lowers (the deputy's notes n3773, item C, and n3774 of Dec 10, 2026).
//
// What is read here, by name:
//   - the state's fields `walker.rig` (the floor point and the heading), `walker.sunkM` (the amount, left out where
//     it is none) and `walker.head` (the head the walk holds, lowered already);
//   - the engine's function `walkSeam(...).picture(state)` of src/capture/walked.ts: its `rig` (what a session
//     stands its eyes on) and its `eyes` (what a desktop's camera is laid on);
//   - the walk's own `sunkOf(world, head, floorY)`: the roofs of the layout (Ground.ceilings), the walk's margin
//     (walk.build.lowRoofMarginM) and the room the eye needs under a roof (engine.cameraNearM). No number is
//     written here: where two heights are held equal, the walk's own least amount (SUNK_LEAST_M) is the measure.
//
// The eyes a session would have are made here as three makes them: a group at the picture's rig, and on it a child
// at the device's head pose (the head a wearer who stands upright gives: `stillInputs(world).head`, at
// walk.eyeHeightM over his floor). No page, no session, nothing drawn.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { viewCameras } from '../../src/build/view-cameras.ts';
import { ESCAPE_START_PRESET, START_PRESET } from '../../src/capture/presets.ts';
import { walkSeam } from '../../src/capture/walked.ts';
import { gatherDrawings, gatherHandsSlots, gatherRigSlots } from '../../src/capture/world.ts';
import { turnAboutY, type Pose } from '../../src/core/draw.ts';
import type { Vec3, WorldState } from '../../src/walk/contract.ts';
import { bottomOf, gapTo } from '../../src/walk/geometry.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { SUNK_LEAST_M, enterPresets, floorAt, makeState, makeWorld, setBackPresets, stillInputs, sunkOf } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';

const ROOT = resolve(__dirname, '..', '..');
const CONFIG = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8'));
const LAYOUT = JSON.parse(readFileSync(resolve(ROOT, ...CONFIG.world.layout.path.split('/')), 'utf8'));
const world = makeWorld(readWalkSources(ROOT), gatherSystems());
/** The seam of the page: every folder's drawing, as src/capture/walked.ts lays it (loadWorld), without the look's hook. */
const page = walkSeam(world, gatherDrawings(), { roundSides: CONFIG.engine.standInRoundSidesCount, rigSlots: gatherRigSlots(), handsSlots: gatherHandsSlots(), viewCameras: viewCameras(CONFIG, LAYOUT) });

/** The side room's start: the preset of the unit's own name. */
const SIDE_ROOM = 'sideroom';
/** Every preset the walk can enter by: the start, each unit's, the escape's, the set-back points, the states entered by name. */
const PRESETS: string[] = [...new Set([START_PRESET, ...Object.keys(CONFIG.units), ESCAPE_START_PRESET, ...setBackPresets(world).map((p) => p.name), ...enterPresets(world).map((p) => p.name)])];

/** The head a wearer who stands upright gives, in the rig's own frame: the device's pose over his floor. */
const DEVICE_HEAD: Pose = stillInputs(world).head;

/** Where the eyes of a session stand in the world: the device's head pose laid on the picture's rig, as three lays it. */
function sessionEyes(rig: Pose, deviceHead: Pose): Vec3 {
  const group = new THREE.Group();
  group.position.set(rig.p[0], rig.p[1], rig.p[2]);
  group.quaternion.set(rig.q[0], rig.q[1], rig.q[2], rig.q[3]);
  const head = new THREE.Object3D();
  head.position.set(deviceHead.p[0], deviceHead.p[1], deviceHead.p[2]);
  head.quaternion.set(deviceHead.q[0], deviceHead.q[1], deviceHead.q[2], deviceHead.q[3]);
  group.add(head);
  group.updateMatrixWorld(true);
  const at = head.getWorldPosition(new THREE.Vector3());
  return [at.x, at.y, at.z];
}

/** The undersides of the roofs whose plan holds this point and that lie over this floor, lowest first. */
function roofsOver(p: Vec3, floorY: number): number[] {
  return (world.ground.ceilings ?? []).filter((c) => gapTo(c.shape, p[0], p[2]) === 0 && bottomOf(c.shape) > floorY).map((c) => bottomOf(c.shape)).sort((a, b) => a - b);
}

/** The picture's rig as it is today wherever nothing is sunk: the state's floor point and its heading. */
const rigOfState = (state: WorldState): Pose => ({ p: state.walker.rig.p, q: turnAboutY(state.walker.rig.yawDeg) });

describe('the rig a session stands its eyes on, under a low roof', () => {
  it('the side room\'s start is such a place: a roof of the layout lies over the head, an upright head would stand too high under it, and the state names the amount', () => {
    const state = makeState(world, CONFIG.seed, SIDE_ROOM);
    const floorY = state.walker.rig.p[1];
    const upright: Vec3 = [state.walker.head.p[0], floorY + DEVICE_HEAD.p[1], state.walker.head.p[2]];
    const roofs = roofsOver(upright, floorY);
    expect(roofs.length).toBeGreaterThan(0);
    // Upright, the head stands higher than the walk allows under that roof: the walk's own function says by how much.
    expect(sunkOf(world, upright, floorY)).toBeGreaterThan(0);
    expect(state.walker.sunkM).toBeGreaterThan(0);
    expect(state.walker.sunkM).toBe(sunkOf(world, upright, floorY));
    // The state's head is the upright head less that amount, and the rig is the point on the floor.
    expect(Math.abs(state.walker.head.p[1] - (upright[1] - state.walker.sunkM!))).toBeLessThan(SUNK_LEAST_M);
    expect(floorAt(world.ground, state.walker.rig.p[0], state.walker.rig.p[2])).toBe(floorY);
  });

  it('in a session at the side room\'s start the eyes stand under the roof\'s underside by the walk\'s own room: the picture\'s rig (walkSeam.picture(state).rig) is the state\'s walker.rig lowered by walker.sunkM', () => {
    const state = makeState(world, CONFIG.seed, SIDE_ROOM);
    const floorY = state.walker.rig.p[1];
    const picture = page.picture(state);
    expect(picture.rig).toBeDefined();
    const eyes = sessionEyes(picture.rig!, DEVICE_HEAD);
    const roofs = roofsOver(eyes, floorY);
    expect(roofs.length).toBeGreaterThan(0);
    // Under the stone: lower than the lowest underside over them.
    expect(eyes[1]).toBeLessThan(roofs[0]);
    // And by the walk's own margin and room: the walk's function finds nothing left to lower at these eyes.
    expect(sunkOf(world, eyes, floorY)).toBe(0);
    // They are the head the state holds: the same place in the plan, the same height.
    expect(Math.abs(eyes[0] - state.walker.head.p[0])).toBeLessThan(SUNK_LEAST_M);
    expect(Math.abs(eyes[1] - state.walker.head.p[1])).toBeLessThan(SUNK_LEAST_M);
    expect(Math.abs(eyes[2] - state.walker.head.p[2])).toBeLessThan(SUNK_LEAST_M);
    // The rig is lowered and nothing else of it moves: the same place in the plan, the same heading.
    expect(Math.abs(picture.rig!.p[1] - (floorY - state.walker.sunkM!))).toBeLessThan(SUNK_LEAST_M);
    expect(picture.rig!.p[0]).toBe(state.walker.rig.p[0]);
    expect(picture.rig!.p[2]).toBe(state.walker.rig.p[2]);
    expect(picture.rig!.q).toEqual(turnAboutY(state.walker.rig.yawDeg));
  });

  it('the state is not touched by the picture: walker.rig.p stays the point on the floor, there and after the picture is asked', () => {
    const state = makeState(world, CONFIG.seed, SIDE_ROOM);
    const before = JSON.stringify(state);
    const floorY = floorAt(world.ground, state.walker.rig.p[0], state.walker.rig.p[2]);
    page.picture(state);
    expect(JSON.stringify(state)).toBe(before);
    expect(state.walker.rig.p[1]).toBe(floorY);
  });

  it('a desktop\'s camera is unchanged: the picture\'s eyes are the head of the state, at the side room\'s start and at every preset', () => {
    for (const name of PRESETS) {
      const state = makeState(world, CONFIG.seed, name);
      expect(page.picture(state).eyes, name).toEqual(state.walker.head);
    }
    const side = makeState(world, CONFIG.seed, SIDE_ROOM);
    expect(page.picture(side).eyes.p[1]).toBe(side.walker.head.p[1]);
  });

  it('where sunkM is absent the picture\'s rig holds the same values as today, the state\'s floor point and heading, and the eyes of a session and of a desktop are the same as today', () => {
    const plain = PRESETS.filter((name) => makeState(world, CONFIG.seed, name).walker.sunkM === undefined);
    // Not blind: there are such presets, the start among them, and the side room's is not one.
    expect(plain.length).toBeGreaterThan(0);
    expect(plain).toContain(START_PRESET);
    expect(plain).not.toContain(SIDE_ROOM);
    for (const name of plain) {
      const state = makeState(world, CONFIG.seed, name);
      const picture = page.picture(state);
      expect(picture.rig, name).toEqual(rigOfState(state));
      expect(picture.eyes, name).toEqual(state.walker.head);
      expect(sessionEyes(picture.rig!, DEVICE_HEAD), name).toEqual(sessionEyes(rigOfState(state), DEVICE_HEAD));
    }
  });

  it('sunkM 0 changes nothing: a state that names the amount as 0 gives the picture the rig and the eyes of the same state without it', () => {
    const state = makeState(world, CONFIG.seed, START_PRESET);
    expect(state.walker.sunkM).toBeUndefined();
    const named: WorldState = { ...state, walker: { ...state.walker, sunkM: 0 } };
    const without = page.picture(state);
    const withNone = page.picture(named);
    expect(withNone.rig).toEqual(without.rig);
    expect(withNone.rig).toEqual(rigOfState(state));
    expect(withNone.eyes).toEqual(without.eyes);
    expect(JSON.stringify(withNone)).toBe(JSON.stringify(without));
  });
});
