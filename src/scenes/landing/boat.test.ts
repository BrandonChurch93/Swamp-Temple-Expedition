// The flat boat at the landing as the one made file of the flat boat (the lead's notes n2570 and n2610 of Dec 4,
// 2026: build no second boat; take the escape's made files as scenes_far_builder wrote them). The file stands in
// the box of the escape's waiting boat; ./draw.ts draws it under the landing's own part, moved from that box to
// where this boat is at the tick. Each check here finds a broken copy of what it holds. Nothing here is judged:
// his eye judges.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf, type BuiltModel, type DrawThing } from '../../core/draw.ts';
import { makeState, stillInputs } from '../../walk/state.ts';
import type { WorldState } from '../../walk/contract.ts';
import { drawn, lastStateOf, ROOT, SEED, sources, stateIn, tick, world } from '../../../tests/scenes/checks.ts';
import { readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';
import { buildOf, partOf, thingOf } from '../area.ts';
import { madeOf, type MadeBuild } from '../escape/made.ts';
import { boatOf as waitingBoatOf, UNIT as ESCAPE } from '../escape/system.ts';
import { UNIT, boatHere, glideTicks, system, type LandingSlot } from './system.ts';

const boat = thingOf(sources, UNIT, 'boat');
const boatId = partOf(UNIT, boat.name);
const waiting = waitingBoatOf(sources);
const file = madeOf(sources, waiting.part);
const proudM = buildOf<MadeBuild & { stone: { proudM: number } }>(sources, ESCAPE).stone.proudM;

/** The middle of the boat's floor at a state, as the walk has it: where the boat is. */
const floorMiddle = (state: WorldState): number[] => system.moving!(state.slots[UNIT] as LandingSlot, state.tick, world).floors[0].shape.centre;

/** The least and the most of the file's points on each axis, in the frame of the layout, the file drawn at a pose. */
const boundsOf = (model: BuiltModel): { min: number[]; max: number[] } => {
  const points = trianglesOf(readGlb(resolve(ROOT, model.file)));
  const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < points.length; i += 3) for (let a = 0; a < 3; a++) {
    const v = points[i + a] + model.pose.p[a];
    if (v < min[a]) min[a] = v;
    if (v > max[a]) max[a] = v;
  }
  return { min, max };
};

/**
 * What is wrong with the boat as a list draws it, the boat's floor lying with its middle at `at`: it is not drawn
 * once as a model and never as a stand-in, it is not the escape's made file, or its points stand further out of the
 * landing's box of the boat (moved to `at`) than the config allows a made thing, or fall further short of it.
 */
function boatFaults(list: readonly DrawThing[], at: number[]): string[] {
  const models = list.filter((t): t is BuiltModel => t.is === 'model' && t.part === boatId);
  const faults: string[] = [];
  if (models.length !== 1) faults.push(`${boatId}: drawn as ${models.length} models`);
  if (standInsOf(list).some((t) => t.part === boatId)) faults.push(`${boatId}: drawn as a stand-in too`);
  for (const model of models) {
    if (file === undefined || model.file !== file.file || JSON.stringify(model.files) !== JSON.stringify(file.files)) faults.push(`${boatId}: not the one made file of the flat boat`);
    if (model.unit !== UNIT || model.standIn !== false) faults.push(`${boatId}: not handed in as the landing's built model`);
    const { min, max } = boundsOf(model);
    const middle = [at[0], boat.centre[1], at[2]];
    for (let a = 0; a < 3; a++) {
      const half = boat.size![a] / 2;
      const out = Math.max(middle[a] - half - min[a], max[a] - middle[a] - half);
      const short = Math.max(min[a] - (middle[a] - half), middle[a] + half - max[a]);
      if (out > proudM) faults.push(`${boatId}: stands ${out} m out of its box on axis ${a}`);
      if (short > proudM) faults.push(`${boatId}: falls ${short} m short of its box on axis ${a}`);
    }
  }
  return faults;
}

describe('the landing\'s flat boat', () => {
  it('is one boat with the escape\'s: both boxes of the layout have one size and one turn, and a made file is handed in for it', () => {
    expect(boat.size).toEqual(waiting.solid.size);
    expect(boat.turn_y_deg ?? 0).toBe(waiting.solid.turn_y_deg ?? 0);
    expect(boat.centre[1]).toBe(waiting.solid.centre[1]);
    expect(file).toBeDefined();
    expect(proudM).toBeGreaterThan(0);
  });

  it('draws the escape\'s made file under its own part where the boat is, at every tick of the glide in and at its rest, and never a stand-in', () => {
    let state = makeState(world, SEED, UNIT);
    const ticks = glideTicks(sources);
    expect(ticks).toBeGreaterThan(0);
    const seen: number[][] = [];
    for (let n = 0; n <= ticks; n++) {
      // Each tick of the glide in is read; the file's points are read where the boat starts, half way and at its rest.
      const list = drawn(UNIT, state);
      const at = floorMiddle(state);
      const models = list.filter((t): t is BuiltModel => t.is === 'model' && t.part === boatId);
      expect(models.length, `tick ${n}`).toBe(1);
      [0, 1, 2].forEach((a) => expect(models[0].pose.p[a] + waiting.solid.centre[a], `tick ${n}`).toBeCloseTo(a === 1 ? boat.centre[1] : at[a], 12));
      if (n === 0 || n === Math.round(ticks / 2) || n === ticks) { expect(boatFaults(list, at), `tick ${n}`).toEqual([]); seen.push(at); }
      if (n < ticks) state = tick(state, stillInputs(world));
    }
    // It moved: the three places are apart, and the last is the layout's.
    expect(Math.hypot(seen[0][0] - seen[2][0], seen[0][2] - seen[2][2])).toBeGreaterThan(boat.size![2]);
    expect([seen[2][0], seen[2][2]]).toEqual([boat.centre[0], boat.centre[2]]);
    // In a walk made further along the way, while the boat is here.
    const later = stateIn(UNIT, lastStateOf(UNIT));
    if (boatHere(later.slots[UNIT] as LandingSlot, world)) expect(boatFaults(drawn(UNIT, later), floorMiddle(later))).toEqual([]);
  });

  it('finds a broken copy: the file left where the escape has it, moved a metre off, drawn twice, drawn beside its stand-in, or another file in its place', () => {
    const state = makeState(world, SEED, UNIT);
    const list = drawn(UNIT, state);
    const at = floorMiddle(state);
    const mine = list.find((t): t is BuiltModel => t.is === 'model' && t.part === boatId);
    if (mine === undefined || file === undefined) throw new Error('the boat is not drawn as a model');
    const others = list.filter((t) => t !== mine);
    /** The boat's model moved by a number of metres along one axis from where it is drawn, or laid at no pose at all. */
    const moved = (axis: number, by: number): BuiltModel => ({ ...mine, pose: { ...mine.pose, p: [0, 1, 2].map((a) => (Number.isNaN(by) ? 0 : mine.pose.p[a] + (a === axis ? by : 0))) as [number, number, number] } });
    expect(boatFaults(list, at)).toEqual([]);
    expect(boatFaults([...others, moved(0, NaN)], at)).not.toEqual([]);
    expect(boatFaults([...others, moved(0, 1)], at)).not.toEqual([]);
    expect(boatFaults([...others, moved(1, 1)], at)).not.toEqual([]);
    expect(boatFaults([...others, moved(0, 0)], at)).toEqual([]);
    expect(boatFaults([...list, mine], at)).not.toEqual([]);
    expect(boatFaults(others, at)).not.toEqual([]);
    const other = list.find((t): t is BuiltModel => t.is === 'model' && t.part !== boatId);
    if (other === undefined) throw new Error('the landing draws no other model');
    expect(boatFaults([...others, { ...mine, file: other.file }], at)).not.toEqual([]);
    expect(boatFaults([...others, { ...mine, unit: ESCAPE }], at)).not.toEqual([]);
    const standIn = standInsOf(list)[0];
    expect(boatFaults([...list, { ...standIn, part: boatId }], at)).not.toEqual([]);
  });
});
