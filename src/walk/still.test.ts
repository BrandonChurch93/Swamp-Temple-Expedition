// The lead's ruling 4 (Dec 3, 2026): a hand that no input moves rests at the desktop place, beside, below and
// before the head, each hand on its own side, and never at the head. One function gives that pose
// (src/capture/hand-rest.ts) and the walk calls it: these tests hold that the inputs of a walker who stands
// still, and so every preset with no take, carry exactly what that function gives.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { handAtRest, HAND_REST_PATHS } from '../capture/hand-rest.ts';
import { configPaths } from './config-paths.ts';
import type { HandName, Pose, Vec3 } from './contract.ts';
import { turned } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, setBackPresets, stepState, stillInputs } from './state.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const world = makeWorld(sources, []);
const HANDS: HandName[] = ['main', 'other'];
const gap = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('the inputs of a walker who stands still (ruling 4)', () => {
  const still = stillInputs(world);

  it('hold each hand where the one function rests it, from the head of the same inputs', () => {
    expect(still.head.p).toEqual([0, sources.config.walk.eyeHeightM, 0]);
    for (const hand of HANDS) expect(still.hands[hand], hand).toEqual(handAtRest(hand, still.head, sources.config.engine));
  });

  it('never hold a hand at the head, nor the two hands at one place', () => {
    for (const hand of HANDS) {
      expect(gap(still.hands[hand].p, still.head.p), hand).toBeGreaterThan(0);
      // Below the eyes and before them: -z is ahead in the rig's frame.
      expect(still.hands[hand].p[1], hand).toBeLessThan(still.head.p[1]);
      expect(still.hands[hand].p[2], hand).toBeLessThan(still.head.p[2]);
    }
    // Each on its own side of the head.
    expect((still.hands.main.p[0] - still.head.p[0]) * (still.hands.other.p[0] - still.head.p[0])).toBeLessThan(0);
  });

  it('grip nothing and ask for nothing', () => {
    expect(still.grip).toEqual({ main: false, other: false });
    expect(still.move).toEqual({ forward: 0, right: 0, run: false });
    expect(still.turnDeg).toBe(0);
  });

  it('put the hands at rest at every preset with no take: of every unit and of every set-back point', () => {
    const presets = [...Object.keys(sources.config.units), ...setBackPresets(world).map((x) => x.name)];
    expect(presets.length).toBeGreaterThan(Object.keys(sources.config.units).length);
    const away = HANDS.map((hand) => gap(still.hands[hand].p, still.head.p));
    for (const far of away) expect(far).toBeGreaterThan(0);
    for (const preset of presets) {
      const { walker } = makeState(world, sources.config.seed, preset);
      for (const [i, hand] of HANDS.entries()) {
        // As far from the head as the rest place lies, and at the rest place carried into the world by the rig.
        expect(gap(walker.hands[hand].p, walker.head.p), `${preset} ${hand}`).toBeCloseTo(away[i], 9);
        const [x, z] = turned(still.hands[hand].p[0], still.hands[hand].p[2], walker.rig.yawDeg);
        const at: Vec3 = [walker.rig.p[0] + x, walker.rig.p[1] + still.hands[hand].p[1], walker.rig.p[2] + z];
        expect(gap(walker.hands[hand].p, at), `${preset} ${hand}`).toBeLessThan(1e-9);
      }
    }
  });

  it('keep the hands at rest through a tick of the still inputs', () => {
    const before = makeState(world, sources.config.seed, Object.keys(sources.config.units)[0]);
    const after = stepState(world, before, still).state;
    for (const hand of HANDS) expect(gap(after.walker.hands[hand].p, after.walker.head.p), hand).toBeCloseTo(gap(still.hands[hand].p, still.head.p), 9);
  });

  it('fail in words where the config lacks one of the three numbers, and the walk\'s cut of the config carries all three', () => {
    for (const path of HAND_REST_PATHS) {
      expect(configPaths, path).toContain(path);
      const keys = path.split('.');
      const config = JSON.parse(JSON.stringify(sources.config)) as Record<string, Record<string, unknown>>;
      expect(typeof config[keys[0]][keys[1]], path).toBe('number');
      delete config[keys[0]][keys[1]];
      const lacking = makeWorld({ ...sources, config: config as unknown as typeof sources.config }, []);
      expect(() => stillInputs(lacking), path).toThrow(`The config has no number \`${path}\``);
    }
  });

  it('a pose the head\'s own way: a hand at rest is turned as the head looks', () => {
    const rest: Pose = still.hands.main;
    expect(rest.q).toEqual(still.head.q);
  });
});
