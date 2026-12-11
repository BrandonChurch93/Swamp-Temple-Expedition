// Reads only; draws no picture. Replays the performer's whole take on this tree and, for each near unit, says what the table and the draw list hold.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { DrawList, FolderDrawing } from '../../../../src/core/draw.ts';
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeState, makeWorld, stepState } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
import { allStates } from '../../../../src/walk/table.ts';

const drawings = import.meta.glob<{ drawing: FolderDrawing }>('../../../../src/scenes/*/draw.ts', { eager: true });
const drawingOf = (unit: string): FolderDrawing => drawings[Object.keys(drawings).find((p) => p.endsWith(`/${unit}/draw.ts`))!].drawing;

export function run(root: string, takeFile: string, units: string[]): unknown {
  const sources = readWalkSources(root);
  const world = makeWorld(sources, gatherSystems());
  const rows = new Map(allStates(world.table).map((s: any) => [s.id, s]));
  const read = JSON.parse(readFileSync(takeFile, 'utf8')); const take = read.take ?? read;
  let state = makeState(world, take.seed, take.preset);
  const visits: { at: string; unit: string; from: number; to: number }[] = [];
  const per: Record<string, { lists: number; faults: string[]; parts: Map<string, { is: Set<string>; flagged: boolean; ticks: number; first: number; last: number; poses: Set<string>; files: Set<string> }>; least: number; most: number }> = {};
  for (const u of units) per[u] = { lists: 0, faults: [], parts: new Map(), least: Infinity, most: 0 };
  const look = (u: string, tick: number): void => {
    let list: DrawList;
    try { list = drawingOf(u).draw((state.slots as any)[u], state.tick, world); } catch (e) { if (per[u].faults.length < 5) per[u].faults.push(`tick ${tick}: ${(e as Error).message.slice(0, 200)}`); return; }
    per[u].lists += 1; per[u].least = Math.min(per[u].least, list.length); per[u].most = Math.max(per[u].most, list.length);
    for (const t of list as readonly any[]) {
      const key = `${t.part}${t.piece ? ` / ${t.piece}` : ''}`;
      let p = per[u].parts.get(key);
      if (!p) { p = { is: new Set(), flagged: false, ticks: 0, first: tick, last: tick, poses: new Set(), files: new Set() }; per[u].parts.set(key, p); }
      p.is.add(t.is); p.flagged ||= !!t.standIn; p.ticks += 1; p.last = tick;
      if (p.poses.size < 3 && t.pose?.p) p.poses.add(t.pose.p.map((v: number) => v.toFixed(2)).join(','));
      if (t.file) p.files.add(t.file);
    }
  };
  const gate: unknown[] = [];
  let n = 0; let stopped: string | null = null; let lastAt = '';
  for (const input of take.inputs) {
    const { tick: _t, ...inputs } = input;
    try { state = stepState(world, state, inputs).state; } catch (e) { stopped = `tick ${state.tick}: ${(e as Error).message}`; break; }
    n += 1;
    const at = (state.walker as any).table.at as string;
    const unit = (rows.get(at) as any)?.unit ?? '?';
    if (at !== lastAt) {
      visits.push({ at, unit, from: state.tick, to: state.tick }); lastAt = at;
      if (unit === 'gate' || at.startsWith('logrun') && gate.length < 12) { const g: any = (state.slots as any).gate; gate.push({ tick: state.tick, at, vinesCut: g.vines.cut, disc: g.disc, turnedDeg: g.turnedDeg, rolledTicks: g.rolledTicks, feet: state.walker.feet.map((v: number) => +v.toFixed(2)) }); }
    } else visits[visits.length - 1].to = state.tick;
    if (units.includes(unit) ? n % 6 === 0 : n % 120 === 0) for (const u of units) if (u === unit || n % 120 === 0) look(u, state.tick);
  }
  const out: Record<string, unknown> = {};
  for (const u of units) {
    const parts = [...per[u].parts.entries()];
    const missing = [...new Set(parts.flatMap(([, p]) => [...p.files]))].filter((f) => !existsSync(resolve(root, f)));
    out[u] = {
      states: visits.filter((v) => v.unit === u).map((v) => `${v.at} ${v.from}-${v.to}`),
      statesOfTable: [...rows.values()].filter((s: any) => s.unit === u).map((s: any) => s.id),
      lists: per[u].lists, faults: per[u].faults, things: [per[u].least, per[u].most], parts: parts.length,
      flaggedParts: parts.filter(([, p]) => p.flagged).length, standins: parts.filter(([, p]) => p.is.has('standin')).map(([k]) => k),
      moving: parts.filter(([, p]) => p.poses.size > 1).map(([k, p]) => `${k}: ${[...p.poses].join(' -> ')}`),
      comeAndGo: parts.filter(([, p]) => p.ticks < per[u].lists).map(([k, p]) => `${k}: ${p.ticks} of ${per[u].lists} lists, ticks ${p.first}-${p.last}`),
      files: new Set(parts.flatMap(([, p]) => [...p.files])).size, filesMissing: missing,
    };
  }
  return { head: 'see the log', inputs: take.inputs.length, stepped: n, stopped, endAt: lastAt, gate, out };
}
