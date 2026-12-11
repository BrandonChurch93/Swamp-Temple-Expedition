// SCRATCH (not committed): the ways a person may take that the whole take does not: back for the disc, off the broken end,
// to the curtain without a tool and back for it. On each, every near unit's draw list is read every 6th tick: no throw, no missing file.
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { FolderDrawing } from '../../src/core/draw.ts';
import { pointAt, thingOf } from '../../src/scenes/area.ts';
import { cutBuildOf } from '../../src/scenes/cut.ts';
import { statesOfTheFall, UNIT as CROSSING } from '../../src/scenes/crossing/system.ts';
import { discRows } from '../../src/scenes/gate/system.ts';
import { systems as sceneSystems } from '../../src/scenes/systems.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { allActs } from '../../src/walk/table.ts';
import { handsWith } from '../../src/hands/shapes.ts';
import { pathOf, sources } from './checks.ts';
import { cuts, isNear, NEAR, outline, route, Walk } from './hands-walk.ts';

const drawings = import.meta.glob<{ drawing: FolderDrawing }>('../../src/scenes/*/draw.ts', { eager: true });
const drawingOf = (unit: string): FolderDrawing => drawings[Object.keys(drawings).find((p) => p.endsWith(`/${unit}/draw.ts`))!].drawing;
const ROOT = resolve(__dirname, '..', '..');

function watched(walk: Walk) {
  const seen = { lists: 0, faults: [] as string[], missing: new Set<string>(), states: [] as string[], least: {} as Record<string, number> };
  const beat = walk.beat.bind(walk);
  let n = 0;
  (walk as any).beat = (...a: any[]) => {
    const r = (beat as any)(...a);
    if (seen.states[seen.states.length - 1] !== walk.at) seen.states.push(walk.at);
    if (++n % 6 === 0) for (const u of NEAR) {
      try {
        const list = drawingOf(u).draw((walk.now.slots as any)[u], walk.now.tick, walk.of) as readonly any[];
        seen.lists += 1; seen.least[u] = Math.min(seen.least[u] ?? Infinity, list.length);
        for (const t of list) if (t.file && !existsSync(resolve(ROOT, t.file))) seen.missing.add(t.file);
      } catch (e) { if (seen.faults.length < 6) seen.faults.push(`${u} tick ${walk.now.tick} in ${walk.at}: ${(e as Error).message.slice(0, 160)}`); }
    }
    return r;
  };
  return seen;
}
const say = (name: string, walk: Walk, seen: ReturnType<typeof watched>, more: unknown = {}) => console.log(JSON.stringify({ name, endAt: walk.at, ticks: walk.now.tick, tools: walk.tools, setBacks: walk.events.filter((e) => e.kind === 'setBack').length, refused: walk.log.filter((l) => !l.ok).length, lists: seen.lists, faults: seen.faults, missing: [...seen.missing], least: seen.least, states: seen.states, more }));

describe('scratch: the ways a person may take', () => {
  it('back for the disc from the socket', () => {
    const table = makeWorld(sources, sceneSystems).table;
    const { fit } = discRows(makeWorld(sources, sceneSystems));
    const takes = allActs(table).filter((a) => a.by === 'walker' && a.gives === fit.thing);
    const first = outline(makeWorld(sources, sceneSystems)).acts.map((a) => a.id).find((id) => takes.some((t) => t.id === id)) as string;
    const walk = new Walk({ page: true, leaves: [first] });
    const seen = watched(walk);
    const stopped = walk.along(route(), () => !isNear(walk.at));
    say('back for the disc', walk, seen, { stopped });
    expect(seen.faults).toEqual([]); expect([...seen.missing]).toEqual([]);
  });
  it('off the broken end, set back, then on', () => {
    const walk = new Walk({ page: true });
    const seen = watched(walk);
    walk.along(route(), () => statesOfTheFall(walk.of).has(walk.at));
    const behind = walk.behind;
    const drop = pathOf(CROSSING)[0];
    walk.go(pointAt(sources, CROSSING, -1));
    walk.go([drop[0] - 1, drop[1], drop[2] - 0.2], 0.05, () => walk.events.some((e) => e.kind === 'setBack'));
    for (let i = 0; i < 30; i++) walk.beat();
    const stopped = walk.along(route().slice(behind), () => !isNear(walk.at));
    say('off the broken end', walk, seen, { stopped });
    expect(seen.faults).toEqual([]); expect([...seen.missing]).toEqual([]);
  });
  it('to the curtain with no tool, then with the machete only, then back for the lantern, and on through the door', () => {
    const [unit, row] = [...cuts][0];
    const walk = new Walk({ page: true, takes: false } as any);
    const seen = watched(walk);
    const vines = thingOf(sources, unit, 'cut');
    const swings = cutBuildOf(sources, unit).swings * 3;
    const where = Object.fromEntries(['machete', 'lantern'].map((id) => [id, [...(walk.hands.things[id].pose?.p as number[])]]));
    for (const p of route()) if (!walk.go(p, 0.05, () => walk.at === row.from)) break;
    walk.go(vines.centre, walk.nearM); walk.swing(unit, 'main', swings);
    const none = { at: walk.at, cut: walk.vinesOf(unit).cut };
    const feet = () => walk.now.walker.feet.map((v) => +v.toFixed(2));
    const pts = route(); const reached = walk.behind;
    // The way back: the points of the route behind him, last first, until the thing is within reach of a walk straight to it.
    const backTo = (id: string) => {
      const from = feet(); let via = 0;
      let ok = walk.go(where[id], walk.nearM);
      for (let n = pts.length - 1; n >= 0 && !ok; n--) {
        if (pts[n][2] < from[2] - 0.5) continue; // only points behind him (the way runs toward smaller z)
        walk.go(pts[n]); via += 1; ok = walk.go(where[id], walk.nearM);
      }
      let taken = 'not tried';
      try { walk.grasp(id); taken = walk.tools[id]; } catch (e) { taken = `throws: ${(e as Error).message.slice(0, 140)}`; }
      return { from, ok, via, stood: feet(), at: walk.at, thingAt: where[id].map((v) => +v.toFixed(2)), taken };
    };
    const fwd = () => { for (const q of pts) if (q[2] < feet()[2] && !walk.go(q, 0.05, () => walk.at === row.from && feet()[2] <= vines.centre[2] + 1.2)) break; walk.go(vines.centre, walk.nearM); return { stood: feet(), at: walk.at }; };
    const m = backTo('machete');
    const hand = handsWith(walk.hands, 'machete')[0] ?? 'main';
    const f1 = fwd(); walk.swing(unit, hand, swings);
    const one = { m, f1, hand, cut: walk.vinesOf(unit).cut, at: walk.at };
    const l = backTo('lantern');
    const f2 = fwd(); walk.swing(unit, hand, swings);
    const both = { l, f2, cut: walk.vinesOf(unit).cut, at: walk.at, tools: { ...walk.tools }, route: pts.slice(0, 8).map((q) => q.map((v) => +v.toFixed(2))), reached };
    const words = walk.events.filter((e: any) => /message|words|said/i.test(e.kind ?? '') || /leftBehind/.test(JSON.stringify(e))).map((e) => JSON.stringify(e).slice(0, 200)).slice(0, 8);
    say('no tool, then back for each', walk, seen, { none, one, both, words });
    expect(seen.faults).toEqual([]); expect([...seen.missing]).toEqual([]);
  });
});
