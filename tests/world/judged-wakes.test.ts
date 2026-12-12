// Which views of the judged list hold a wake at their tick (the helper's note n4253 of Dec 11, 2026: the lantern's
// shine on a wake changes every wake near the lantern, so the views with one are named by code). For every view of
// `views` of the config that names a state, the world is put at the state's preset and stepped to its tick with no
// input, as the page does it for a still (src/capture/interface.ts: startRun, goTo), and the tick's picture is asked
// for its marks on the water; the wakes are the ones the waters would draw of them (wakesOf, wakeSlots). The case
// prints one line for each view; it holds no number of any view fast, since the creatures' and the walk's own tests
// do that for their marks.
import { describe, expect, it } from 'vitest';
import { walkSeam } from '../../src/capture/walked.ts';
import { gatherDrawings, gatherHandsSlots } from '../../src/capture/world.ts';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { carriedPlaceOf, wakesOf } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { wakeSlots } from '../../src/world/outside.ts';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const sources = readWalkSources(ROOT);
const config = sources.config as unknown as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number }; views: Record<string, unknown> };
const read = (path: string) => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8'));
const look = readLook(read(config.look.file), config.look.lightGroups, (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id)));

interface Row { view: string; preset: string; tick: number; marks: number; wakes: { unit: string; part: string; at: number[]; speedMps: number; strength: number; armM: number; fromFlameM: number | null; fromEyesM: number }[] }

describe('the judged views and the wakes on the water at their ticks', () => {
  it('names, for each view that has a state, the wakes the waters draw at its tick, with how far each lies from the flame and from the eyes', () => {
    const world = makeWorld(sources, gatherSystems());
    const seam = walkSeam(world, gatherDrawings(), { roundSides: config.engine.standInRoundSidesCount, handsSlots: gatherHandsSlots() });
    const views = Object.entries(config.views).filter((entry): entry is [string, { state: { preset: string; tick: number } }] => {
      const state = (entry[1] as { state?: { preset?: unknown; tick?: unknown } } | null)?.state;
      return typeof state?.preset === 'string' && Number.isInteger(state?.tick);
    });
    expect(views.length).toBeGreaterThan(0);
    // One walk for each state: views that share a state share its picture.
    const pictures = new Map<string, ReturnType<typeof seam.picture>>();
    const rows: Row[] = [];
    for (const [view, { state: at }] of views) {
      const key = `${at.preset}@${at.tick}`;
      if (!pictures.has(key)) {
        let state: WorldState = makeState(world, config.seed, at.preset);
        for (let i = 0; i < at.tick; i += 1) state = stepState(world, state, stillInputs(world)).state;
        expect(state.tick, key).toBe(at.tick);
        pictures.set(key, seam.picture(state));
      }
      const picture = pictures.get(key)!;
      const marks = picture.waterMarks ?? [];
      const drawn = wakeSlots(wakesOf(marks), look.water.wakeMax, look.water.wakeLifeSeconds).filter((slot) => slot.run[0] > 0 && slot.run[1] > 0);
      const flame = carriedPlaceOf(picture);
      const eyes = picture.eyes.p;
      const far = (p: readonly number[], x: number, z: number) => Math.hypot(p[0] - x, p[2] - z);
      rows.push({
        view, preset: at.preset, tick: at.tick, marks: marks.length,
        wakes: drawn.map((slot) => {
          const mark = marks.find((m) => m.at[0] === slot.at[0] && m.at[2] === slot.at[1]);
          return { unit: String(mark?.unit), part: String(mark?.part), at: [slot.at[0], slot.at[1]], speedMps: mark?.speedMps ?? 0, strength: slot.run[1], armM: slot.run[0], fromFlameM: flame ? far(flame, slot.at[0], slot.at[1]) : null, fromEyesM: far(eyes, slot.at[0], slot.at[1]) };
        }),
      });
    }
    for (const row of rows) {
      expect(row.wakes.length, row.view).toBeLessThanOrEqual(look.water.wakeMax);
      const said = row.wakes.map((w) => `${w.unit}/${w.part} at x ${w.at[0].toFixed(2)}, z ${w.at[1].toFixed(2)}: ${w.speedMps.toFixed(2)} m/s, strength ${w.strength.toFixed(2)}, arms ${w.armM.toFixed(2)} m, ${w.fromFlameM === null ? 'no flame in the picture' : `${w.fromFlameM.toFixed(2)} m from the flame in plan`}, ${w.fromEyesM.toFixed(2)} m from the eyes in plan`).join('; ');
      console.log(`JUDGED-WAKES ${row.view} (${row.preset} at tick ${row.tick}): ${row.marks} marks on the water, ${row.wakes.length} wakes drawn${said ? `: ${said}` : ''}`);
    }
    console.log(`JUDGED-WAKES the lantern reaches ${look.lantern.reachM} m; views with a wake: ${rows.filter((r) => r.wakes.length > 0).map((r) => r.view).join(', ') || 'none'}; views with a wake nearer the flame than its reach: ${rows.filter((r) => r.wakes.some((w) => w.fromFlameM !== null && w.fromFlameM < look.lantern.reachM)).map((r) => r.view).join(', ') || 'none'}`);
  }, 600000);
});
