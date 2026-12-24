// The log run's made logs (the lead's note n2550 of Dec 4, 2026, 4:07 PM MT, point 5): the three spiked logs with
// their ropes as files of the bake, each in the place of its grey stand-in, posed by the walk's state as the
// stand-in is. Each check here finds a broken copy of what it holds.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { BuiltModel, DrawList } from '../../core/draw.ts';
import { NO_TURN } from '../../core/draw.ts';
import { logShape, swingAt } from '../../walk/logline.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';
import { buildOf } from '../area.ts';
import { modelsFolder, type ModelTable } from '../boardwalk/models.ts';
import { MAPS_BY_FILE, sheetsOf } from '../../world/maps.ts';
import { areaOf, withSink } from './blockout.ts';
// The list the logs are held in is the one before the dressing is laid (`logged`); ./dressing.test.ts holds the page's own list against it.
import { logged as drawing, stone } from './draw.ts';
import { logFaults, logRows, logsOfTable, PIECES, pivotOf, ropesPose, turn, type LogRow, type LogState } from './logs.ts';
import { bake, type StoneBuild } from './stone.ts';
import { logAt, logsOf, mechanism, swingOf, system, UNIT, type LogRunSlot } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const tablePath = buildOf<StoneBuild>(sources, UNIT).models;
const pathOf = (name: string): string => resolve(ROOT, modelsFolder(tablePath), name);
const logs = logsOf(sources);
const swing = swingOf(sources);
const area = areaOf(sources, UNIT);
const rowOf = (part: string, piece: string): LogRow | undefined => logRows.find((row) => row.part === part && row.piece === piece);
const statesAt = (slot: LogRunSlot, tick: number): LogState[] => logs.map((log, i) => ({ part: log.part, rest: log.solid.centre, hangs: logAt(slot, i, tick, world).stands !== 'down' }));

/** What is wrong with the rows of the made logs: a log without its two pieces, and ropes whose pivot is not on the stone over the log's middle. */
function rowFaults(made: readonly LogRow[]): string[] {
  return logs.flatMap((log) => {
    const out: string[] = [];
    const mine = made.filter((row) => row.part === log.part);
    for (const piece of [PIECES.log, PIECES.ropes]) if (mine.filter((row) => row.piece === piece).length !== 1) out.push(`${log.part}: not one file of its ${piece}`);
    if (mine.length !== 2) out.push(`${log.part}: ${mine.length} files`);
    const ropes = mine.find((row) => row.piece === PIECES.ropes);
    if (ropes === undefined || !Array.isArray(ropes.pivot)) return [...out, `${log.part}: its ropes name no pivot`];
    const [x, y, z] = ropes.pivot; const c = log.solid.centre;
    if (x !== c[0] || z !== c[2]) out.push(`${log.part}: the pivot is not over its middle`);
    // The test's own reading of the roof: a thing of the area that lies over the log's middle and whose foot is the pivot's height, above the log.
    const over = area.solids.some((s) => s !== log.solid && s.size !== undefined && Math.abs(c[0] - s.centre[0]) <= s.size[0] / 2 && Math.abs(c[2] - s.centre[2]) <= s.size[2] / 2 && Math.abs(s.centre[1] - s.size[1] / 2 - y) < 1e-6);
    if (!over || y <= c[1] + log.solid.size![1] / 2) out.push(`${log.part}: the pivot is not on the foot of the stone over it`);
    return out;
  });
}

/** The least and the most of the points of a file, along x, y and z. */
function boundsOf(points: ArrayLike<number>): { min: number[]; max: number[] } {
  const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < points.length; i += 1) { min[i % 3] = Math.min(min[i % 3], points[i]); max[i % 3] = Math.max(max[i % 3], points[i]); }
  return { min, max };
}

/** How far the points of a file lie outside a box of the walk, at the most (0: all inside). */
function outside(points: ArrayLike<number>, box: { centre: readonly number[]; size: readonly number[] }): number {
  const { min, max } = boundsOf(points);
  return Math.max(0, ...[0, 1, 2].flatMap((k) => [box.centre[k] - box.size[k] / 2 - min[k], max[k] - box.centre[k] - box.size[k] / 2]));
}

describe('the log run\'s made logs', () => {
  it('holds two files of each log, the log and its ropes, the ropes\' pivot on the stone over the log\'s middle; the broken copies are found', () => {
    expect(logs.length).toBeGreaterThan(0);
    expect(logRows.length).toBe(2 * logs.length);
    expect(bake.parts.filter((row) => row.piece !== undefined).length).toBe(logRows.length);
    expect(rowFaults(logRows)).toEqual([]);
    const ropes = rowOf(logs[0].part, PIECES.ropes)!;
    const moved = (change: (row: LogRow) => LogRow): LogRow[] => logRows.map((row) => (row === ropes ? change(row) : row));
    // The broken copies: the ropes left out; a pivot beside the log's middle; a pivot below the roof; no pivot.
    expect(rowFaults(logRows.filter((row) => row !== ropes))).not.toEqual([]);
    expect(rowFaults(moved((row) => ({ ...row, pivot: [row.pivot![0] + 0.1, row.pivot![1], row.pivot![2]] })))).not.toEqual([]);
    expect(rowFaults(moved((row) => ({ ...row, pivot: [row.pivot![0], row.pivot![1] - 0.5, row.pivot![2]] })))).not.toEqual([]);
    expect(rowFaults(moved(({ pivot: _pivot, ...row }) => row))).not.toEqual([]);
    expect(() => pivotOf({ ...ropes, pivot: undefined })).toThrow();
  });

  it('draws each log as its made file where the stand-in stood, never turned, its ropes from the roof to its middle while it hangs; the broken copies are found', () => {
    const rest = mechanism.rest(world);
    const downM = sources.config.walk.eyeHeightM;
    const slots: [string, LogRunSlot][] = [['at rest', rest], ['the temple down', withSink(rest, { fromM: 0, downM })], ['the first log cut down', { ...rest, down: [0] }], ['dead', { ...rest, dead: true }]];
    for (const [name, slot] of slots) {
      for (const tick of [0, 37, 135]) {
        const before = stone.draw(slot, tick, world);
        const list = drawing.draw(slot, tick, world);
        expect(logFaults(before, list, sources, statesAt(slot, tick)), `${name}, tick ${tick}`).toEqual([]);
        expect(list.filter((t) => t.is === 'standin' && logs.some((log) => log.part === t.part)), `${name}, tick ${tick}`).toEqual([]);
      }
    }
    // The test's own reading of where a log that swings is: the layout's middle and the swing of the config at the tick.
    const tick = 37;
    const list = drawing.draw(undefined, tick, world);
    logs.forEach((log, i) => {
      const body = list.find((t): t is BuiltModel => t.is === 'model' && t.part === log.part && t.piece === PIECES.log)!;
      expect(body.pose.p[0], log.part).toBeCloseTo(swingAt(swing, i, tick * world.tickSeconds), 9);
      expect([body.pose.p[1], body.pose.p[2]], log.part).toEqual([0, 0]);
      const ropes = list.find((t): t is BuiltModel => t.is === 'model' && t.part === log.part && t.piece === PIECES.ropes)!;
      // The low end of the ropes' line, a point of the file under the pivot at the log's height, stands over the log where it is now, on the side it has swung to.
      const pivot = pivotOf(rowOf(log.part, PIECES.ropes)!);
      const low = turn(ropes.pose.q, [pivot[0], log.solid.centre[1], pivot[2]]).map((v, k) => v + ropes.pose.p[k]);
      const off = swingAt(swing, i, tick * world.tickSeconds);
      expect(Math.sign(low[0] - pivot[0]), log.part).toBe(Math.sign(off));
      expect(Math.abs(low[0] - pivot[0]), log.part).toBeLessThanOrEqual(Math.abs(off) + 1e-9);
    });
    expect(logs.some((_, i) => Math.abs(swingAt(swing, i, tick * world.tickSeconds)) > 0.1)).toBe(true);
    // A log that is cut down lies on the floor without ropes.
    const cut = drawing.draw({ ...mechanism.rest(world), down: [0] }, tick, world);
    expect(cut.filter((t) => t.is === 'model' && t.part === logs[0].part).map((t) => (t as BuiltModel).piece)).toEqual([PIECES.log]);
    // The broken copies, each at a tick where the logs have swung: the ropes turned the other way; the ropes left
    // hanging straight; the log turned; the log left at its rest; a stand-in beside the made log; ropes on a log
    // that is cut down; the ropes left out; a made log that is not handed in.
    const before = stone.draw(undefined, tick, world);
    const states = statesAt(mechanism.rest(world), tick);
    const change = (piece: string, to: (model: BuiltModel) => BuiltModel): DrawList => list.map((t) => (t.is === 'model' && t.part === logs[0].part && t.piece === piece ? to(t) : t));
    expect(Math.abs(swingAt(swing, 0, tick * world.tickSeconds))).toBeGreaterThan(0.01);
    expect(logFaults(before, change(PIECES.ropes, (m) => ({ ...m, pose: ropesPose(pivotOf(rowOf(m.part, PIECES.ropes)!), states[0].rest, [-swingAt(swing, 0, tick * world.tickSeconds), 0, 0]) })), sources, states)).not.toEqual([]);
    expect(logFaults(before, change(PIECES.ropes, (m) => ({ ...m, pose: { p: [0, 0, 0], q: [...NO_TURN] } })), sources, states)).not.toEqual([]);
    expect(logFaults(before, change(PIECES.log, (m) => ({ ...m, pose: { ...m.pose, q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] } })), sources, states)).not.toEqual([]);
    expect(logFaults(before, change(PIECES.log, (m) => ({ ...m, pose: { p: [0, 0, 0], q: [...NO_TURN] } })), sources, states)).not.toEqual([]);
    expect(logFaults(before, [...list, before.find((t) => t.is === 'standin' && t.part === logs[0].part)!], sources, states)).not.toEqual([]);
    expect(logFaults(before, list, sources, states.map((s, i) => (i === 0 ? { ...s, hangs: false } : s)))).not.toEqual([]);
    expect(logFaults(before, list.filter((t) => !(t.is === 'model' && t.part === logs[0].part && t.piece === PIECES.ropes)), sources, states)).not.toEqual([]);
    expect(logFaults(before, list, sources, states, logRows.filter((row) => row.part !== logs[0].part))).not.toEqual([]);
    expect(logsOfTable(sources, logRows.filter((row) => row.part !== logs[0].part)).length).toBe(logRows.length - 2);
  });

  it('keeps each made log with its spikes inside the box the walk stops the walker with, and its ropes from inside the stone down into the log; the broken copies are found', () => {
    logs.forEach((log) => {
      const box = logShape(log.solid, swing.spikeReachM, 0);
      const body = trianglesOf(readGlb(pathOf(rowOf(log.part, PIECES.log)!.file)));
      expect(body.length, log.part).toBeGreaterThan(0);
      expect(outside(body, box), `${log.part}: the made log stands out of the walk's box`).toBe(0);
      // The spikes are there: the made log is wider than the bare log of the layout, on both sides and above and below.
      const bounds = boundsOf(body);
      for (const k of [0, 1]) {
        expect(bounds.max[k] - log.solid.centre[k], log.part).toBeGreaterThan(log.solid.size![k] / 2);
        expect(log.solid.centre[k] - bounds.min[k], log.part).toBeGreaterThan(log.solid.size![k] / 2);
      }
      // The broken copies: the same log pushed aside by the spikes' reach; the same log grown by a tenth.
      expect(outside(Float32Array.from(body, (v, i) => (i % 3 === 0 ? v + swing.spikeReachM : v)), box)).toBeGreaterThan(0);
      expect(outside(Float32Array.from(body, (v, i) => box.centre[i % 3] + (v - box.centre[i % 3]) * 1.1), box)).toBeGreaterThan(0);
      const row = rowOf(log.part, PIECES.ropes)!;
      const pivot = pivotOf(row);
      const ropes = boundsOf(trianglesOf(readGlb(pathOf(row.file))));
      const ropeFaults = (b: { min: number[]; max: number[] }): string[] => [
        ...(b.max[1] > pivot[1] ? [] : ['the ropes do not reach into the stone over the log']),
        ...(b.min[1] < log.solid.centre[1] && b.min[1] > log.solid.centre[1] - log.solid.size![1] / 2 ? [] : ['the ropes do not end inside the log, below its middle']),
        ...(b.min[0] > pivot[0] - log.solid.size![0] / 2 && b.max[0] < pivot[0] + log.solid.size![0] / 2 ? [] : ['the ropes do not hang straight over the log']),
        ...(b.min[2] > log.solid.centre[2] - log.solid.length! / 2 && b.max[2] < log.solid.centre[2] + log.solid.length! / 2 ? [] : ['the ropes do not hang within the log\'s length']),
      ];
      expect(ropeFaults(ropes), log.part).toEqual([]);
      // The broken copies: ropes that stop at the log's top; ropes that hang beside the log; ropes that stop short of the roof.
      expect(ropeFaults({ min: [ropes.min[0], log.solid.centre[1] + log.solid.size![1] / 2, ropes.min[2]], max: ropes.max })).not.toEqual([]);
      expect(ropeFaults({ min: ropes.min.map((v, k) => (k === 0 ? v + log.solid.size![0] : v)), max: ropes.max.map((v, k) => (k === 0 ? v + log.solid.size![0] : v)) })).not.toEqual([]);
      expect(ropeFaults({ min: ropes.min, max: [ropes.max[0], pivot[1] - 0.1, ropes.max[2]] })).not.toEqual([]);
    });
  });

  it('holds the drawn spikes of each log near the walk\'s shape of that log, on each of its four sides across the log, by the bound of the config; the broken copies are found', () => {
    // What the walker sees and what the walk meets agree: the walk stops the walker at the faces of a log's box
    // (src/walk/logline.ts, `logShape`), and there he sees air between that face and the nearest drawn spike. The
    // test above holds one half (no drawn point stands out of the box); this one holds the other: on no side across
    // the log is that air more than units.logrun.build.logSpikeAirMaxM, in metres. The bound is the config's own.
    const maxAirM = buildOf<StoneBuild & { logSpikeAirMaxM?: unknown }>(sources, UNIT).logSpikeAirMaxM;
    expect(typeof maxAirM === 'number' && maxAirM > 0, 'units.logrun.build.logSpikeAirMaxM is no number above zero').toBe(true);
    const bound = maxAirM as number;
    /** The air on each of the four sides across a log (x and y, both ways), in metres: from the point of the drawn log that reaches farthest to that side, the tip of a spike, to the face of the walk's shape on that side. */
    const airOf = (points: ArrayLike<number>, shape: { centre: readonly number[]; size: readonly number[] }): number[] => {
      const { min, max } = boundsOf(points);
      return [0, 1].flatMap((k) => [min[k] - (shape.centre[k] - shape.size[k] / 2), shape.centre[k] + shape.size[k] / 2 - max[k]]);
    };
    const rest = mechanism.rest(world);
    logs.forEach((log, i) => {
      const file = trianglesOf(readGlb(pathOf(rowOf(log.part, PIECES.log)!.file)));
      expect(file.length, log.part).toBeGreaterThan(0);
      for (const tick of [0, 37, 135]) {
        // The drawn log: the points of its file, moved as the page's list moves the file at this tick (never turned: the second test). The walk's shape: the one the walk meets the log with at the same tick.
        const body = drawing.draw(rest, tick, world).find((t): t is BuiltModel => t.is === 'model' && t.part === log.part && t.piece === PIECES.log)!;
        const drawn = Array.from(file, (v, n) => v + body.pose.p[n % 3]);
        const { shape } = logAt(rest, i, tick, world);
        const air = airOf(drawn, shape);
        expect(Math.max(...air), `${log.part}, tick ${tick}: ${Math.max(...air).toFixed(4)} m of air between the walk's shape and the farthest drawn spike on a side (x-, x+, y-, y+: ${air.map((a) => a.toFixed(4)).join(', ')})`).toBeLessThanOrEqual(bound);
        // The broken copies, against the same shape: the bare log of the layout, without a spike; the made log drawn
        // thinner, its spikes pulled in toward its axis; the made log drawn aside from where the walk has it, by twice the bound.
        const c = shape.centre; const half = log.solid.size![0] / 2; const thinner = 1 - (4 * bound) / shape.size[0];
        const bare = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].flatMap((z) => [c[0] + x * half, c[1] + y * half, c[2] + (z * log.solid.length!) / 2])));
        expect(Math.max(...airOf(bare, shape)), log.part).toBeGreaterThan(bound);
        expect(Math.max(...airOf(drawn.map((v, n) => (n % 3 === 2 ? v : c[n % 3] + (v - c[n % 3]) * thinner)), shape)), log.part).toBeGreaterThan(bound);
        expect(Math.max(...airOf(drawn.map((v, n) => (n % 3 === 0 ? v + 2 * bound : v)), shape)), log.part).toBeGreaterThan(bound);
      }
    });
  });

  it('wears on each log a colour sheet of its own for its bark, with the folder\'s own relief; a copy with a log\'s row lost wears the folder\'s colour again and is found', () => {
    // The lead's note n2590 (Dec 4, 2026, 5:14 PM MT), point 2a: "the logs are bright orange ... Bring the logs to the
    // picture's dark wet wood". The folder's bark sheet is the swamp's red-brown; the logs' files wear the grey one the
    // folder holds, named under each file's own name in the folder's table (`mapsByFile`, src/world/maps.ts).
    const json = <T>(path: string): T => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as T;
    const units = json<{ units: Record<string, { build?: { models?: string } } | string> }>('config/showcase.json').units;
    const beside = Object.values(units).flatMap((unit) => (typeof unit === 'object' && unit.build?.models && modelsFolder(unit.build.models) === modelsFolder(tablePath) && Object.keys(json<ModelTable>(unit.build.models).maps ?? {}).length > 0 ? [unit.build.models] : []));
    expect(beside.length).toBe(1);
    const folder = json<ModelTable & { [MAPS_BY_FILE]?: Record<string, Record<string, unknown>> }>(beside[0]);
    /** The files of the logs whose bark wears the folder's own colour, or a sheet that is not in the folder, or another relief than the folder's. */
    const faults = (table: typeof folder): string[] => logRows.filter((row) => row.piece === PIECES.log).flatMap((row) => row.materials.filter((material) => sheetsOf(table, material) !== null).flatMap((material) => {
      const own = sheetsOf(table, material, row.file); const common = sheetsOf(table, material);
      if (own === null || own.colour === null || own.colour === common?.colour) return [`${row.file}: ${material} wears the folder's own colour`];
      if (!existsSync(pathOf(own.colour))) return [`${row.file}: the colour sheet ${own.colour} is not in the folder`];
      return own.normal === common?.normal && own.height === common?.height ? [] : [`${row.file}: the relief of ${material} is not the folder's own`];
    }));
    const barked = logRows.filter((row) => row.piece === PIECES.log && row.materials.some((material) => sheetsOf(folder, material) !== null));
    expect(barked.length).toBe(logs.length);
    expect(faults(folder)).toEqual([]);
    // The broken copies: one log's row lost; a sheet that is not there.
    const lost = JSON.parse(JSON.stringify(folder)) as typeof folder; delete lost[MAPS_BY_FILE]![barked[0].file];
    // Each surface of that log's file that the folder has sheets for is a fault of its own (its bark, and since take 9 its cut ends).
    const sheeted = barked[0].materials.filter((material) => sheetsOf(folder, material) !== null).length;
    expect(faults(lost).length).toBe(sheeted);
    const missing = JSON.parse(JSON.stringify(folder)) as typeof folder;
    for (const row of Object.values(missing[MAPS_BY_FILE]![barked[0].file])) (row as { colour: string }).colour = 'no-sheet-of-the-folder.colour.png';
    expect(faults(missing).length).toBe(sheeted);
    // The lead's note n2940 (Dec 5, 2026, 6:01 AM MT), point 6: "the log run's logs toward S06". S06's cut ends are dark
    // end grain: a log's cut ends wear a sheet of their own, not its bark's (take 8 drew the bark across the cut, tan and striped).
    /** The logs' files that wear fewer than two colour sheets of their own: the cut ends wear the bark's, or the folder's. */
    const oneSheet = (table: typeof folder): string[] => barked.filter((row) => new Set(row.materials.flatMap((material) => {
      const own = sheetsOf(table, material, row.file); const common = sheetsOf(table, material);
      return own !== null && own.colour !== null && own.colour !== common?.colour ? [own.colour] : [];
    })).size < 2).map((row) => row.file);
    expect(oneSheet(folder)).toEqual([]);
    // The broken copy: one log whose every surface wears its bark's sheet, as take 8 had it.
    const barkAcross = JSON.parse(JSON.stringify(folder)) as typeof folder; const rowsOf = barkAcross[MAPS_BY_FILE]![barked[0].file] as Record<string, { colour: string }>;
    const first = Object.values(rowsOf)[0].colour; for (const row of Object.values(rowsOf)) row.colour = first;
    expect(oneSheet(barkAcross)).toEqual([barked[0].file]);
  });

  it('keeps the current world box on each made log body alone if its file fails', () => {
    const rest = mechanism.rest(world);
    const lowered = withSink(rest, { fromM: 0, downM: sources.config.walk.eyeHeightM });
    const { mercySetBacks } = buildOf<StoneBuild & { mercySetBacks: number }>(sources, UNIT);
    const recovery: LogRunSlot = { ...rest, dead: false, backs: mercySetBacks };
    const slots: LogRunSlot[] = [rest, lowered, { ...rest, down: [0] }, { ...rest, dead: true }, recovery];
    expect(logs.length).toBeGreaterThan(0);
    for (const slot of slots) for (const tick of [0, 37, 135]) {
      if (slot === recovery) {
        for (const [i, log] of logs.entries()) expect(logAt(slot, i, tick, world).stands, log.part).toBe('still');
      }
      const before = stone.draw(slot, tick, world);
      const list = drawing.draw(slot, tick, world);
      for (const { part, hangs } of statesAt(slot, tick)) {
        const boxes = before.flatMap((t) => t.is === 'standin' && t.part === part ? [t] : []);
        expect(boxes, part).toHaveLength(1);
        expect(boxes[0]).toMatchObject({ is: 'standin', standIn: true, part, unit: UNIT, shape: { kind: 'box' } });
        expect(list.some((t) => t.is === 'standin' && t.part === part), part).toBe(false);
        const models = list.filter((t): t is BuiltModel => t.is === 'model' && t.part === part);
        const bodies = models.filter((m) => m.piece === PIECES.log);
        expect(bodies, part).toHaveLength(1);
        expect(bodies[0]).toMatchObject({ unit: UNIT, standIn: false });
        expect(bodies[0].failedStandIn, part).toEqual({ ...boxes[0], piece: PIECES.log });
        const ropes = models.filter((m) => m.piece === PIECES.ropes);
        expect(ropes, part).toHaveLength(hangs ? 1 : 0);
        for (const rope of ropes) expect(rope.failedStandIn, part).toBeUndefined();
      }
    }
  });
});
