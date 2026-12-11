// The rising water of the escape: at every state of the escape, and as the water rises, the look lays the water of
// the room the walker is in at the height the walk has it. No picture is drawn here.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { StandIn } from '../../src/core/draw.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { risingOf } from '../../src/scenes/escape/draw.ts';
import { mechanism, roomsOf, UNIT, waterOf, type EscapeSlot } from '../../src/scenes/escape/system.ts';
import { boundsOf, slotAt, statesOf } from '../../src/scenes/logrun/blockout.ts';
import { stillStandIns } from '../../src/scenes/standins.ts';
import { systems } from '../../src/scenes/systems.ts';
import { inside, topOf } from '../../src/walk/geometry.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { areasOf } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { roomSheetsOf, wetRoomOf } from '../../src/world/pool.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number }; units: Record<string, unknown> };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const look = readLook(read(config.look.file), config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const areas = areasOf(layout);
const roundSides = config.engine.standInRoundSidesCount;
const nearM = look.water.mirrorKeepUnderM;
const sources = readWalkSources(root);
const world = makeWorld(sources, systems);
const rooms = roomsOf(world);
const states = statesOf(world.table, sources, UNIT);
const at = (id: string): EscapeSlot => slotAt(mechanism, world, sources.config.seed, id);
// The waters that stand still, as the scenes hand them to the drawer: every unit's sheets.
const standing: StandIn[] = Object.keys(config.units).flatMap((unit) => { try { return stillStandIns(sources, unit); } catch { return []; } }).filter((thing) => thing.shape.kind === 'water');

/** The surface the walk has at a point of the plan: the highest water that holds it, standing or rising. Null where none does. */
function walkSurface(slot: EscapeSlot, x: number, z: number): number | null {
  const tops = [...world.ground.waters, ...waterOf(slot, world)].filter((w) => inside(w.shape, x, z)).map((w) => topOf(w.shape));
  return tops.length ? Math.max(...tops) : null;
}

describe('the rising water of the escape, as the look lays it', () => {
  it('stands in the walker\'s room at the height the walk has it, in every state and as it rises', () => {
    expect(rooms.length).toBeGreaterThan(0);
    const faults: string[] = [];
    let wet = 0;
    for (const state of states) {
      for (const up of [0, 0.05, 0.4, 1.1, 2.5]) {
        const slot = { ...at(state.id), surfaceYM: at(state.id).surfaceYM + up };
        if (slot.water < 0) continue;
        const room = rooms[slot.water];
        const b = boundsOf(room.area);
        const area = areas.find((a) => a.id === String(room.area.id))!;
        const mid: [number, number, number] = [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2];
        const picture = { things: [...standing, ...risingOf(slot, world)], eyes: { p: mid, q: [0, 0, 0, 1] } } as unknown as WorldPicture;
        const walk = walkSurface(slot, mid[0], mid[2]);
        const pool = wetRoomOf(picture, roundSides, area, nearM);
        const name = `${state.id} (${room.id}), the water ${up} m up`;
        const floor = area.floorY ?? area.bedY ?? b.min[1];
        if (pool === null) {
          if (walk !== null && walk > floor + nearM && walk <= b.max[1]) faults.push(`${name}: the walk has water at ${walk} over the floor at ${floor}, and the look lays none`);
          continue;
        }
        wet += 1;
        if (walk === null || Math.abs(pool.waterY - walk) > nearM) faults.push(`${name}: the look lays the water at ${pool.waterY}, and the walk has it at ${walk}`);
        const sheets = roomSheetsOf(picture, roundSides, pool, nearM);
        if (sheets.triangles.length === 0) faults.push(`${name}: the look finds the room wet at ${pool.waterY} and no sheet to draw there`);
      }
    }
    expect(faults).toEqual([]);
    expect(wet).toBeGreaterThan(0);
  });
});
