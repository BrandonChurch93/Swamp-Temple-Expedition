// Reads only; draws no picture. The log run by node, on the site's own world: which starts from the sill pass, by the tick of the swing
// he leaves at, for several lines and paces; and what a person who goes again at once after a set-back meets.
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
import { logRunOf, swingAt } from '../../../../src/walk/logline.ts';
import { logWorldOf } from '../../../../src/walk/loglists.ts';
import { playList } from '../../../../src/walk/play.ts';
import { INPUT_LIST_FORMAT } from '../../../../src/walk/inputs.ts';

export function run(root: string): unknown {
  const sources = readWalkSources(root);
  const site = makeWorld(sources, gatherSystems());
  const lr = logRunOf(sources);
  const whole = logWorldOf(site, lr);
  let world = whole.world; const standIn = whole.standIn;
  const hz = sources.config.clock.tickHz;
  const period = Math.round(lr.swing.seconds * hz);
  const body = sources.config.walk.bodyWidthM;
  const sill = lr.row.point;
  /** One try: he leaves the sill at tick `start` of the swing and walks the line without stopping. */
  const one = (preset: string, start: number, line: readonly [number, number][], runs: boolean) => {
    const list: any = { format: INPUT_LIST_FORMAT, what: 'a try', preset, steps: [{ do: 'wait', seconds: start / hz }, ...line.map((p) => ({ do: 'walk to', p, run: runs }))] };
    const played = playList(world, list, true);
    const back = played.events.find((e: any) => e.kind === 'setBack') as any;
    const touch = played.events.find((e: any) => e.kind === 'touch') as any;
    const w = played.state.walker;
    const stuck = played.steps.findIndex((s) => s.end !== 'done' && s.end !== 'set back');
    const past = !back && !touch && stuck < 0 && w.feet[2] <= lr.farSideZ;
    return { past, hitTick: back ? back.tick : null, by: back?.by ?? touch?.by ?? null, endAt: w.table.at, stuck: stuck < 0 ? null : `${stuck + 1} ${played.steps[stuck].end}`, ticks: played.ticks, feet: w.feet.map((v: number) => +v.toFixed(2)) };
  };
  const map = (preset: string, line: readonly [number, number][], runs: boolean) => {
    const rows = Array.from({ length: period }, (_, s) => one(preset, s, line, runs));
    const str = rows.map((r) => (r.past ? 'o' : r.hitTick !== null ? 'x' : '?')).join('');
    // The open stretches, as [first tick, last tick] of the swing (they may run over the end of the swing).
    const open: [number, number][] = [];
    for (let s = 0; s < period; s++) if (rows[s].past && !rows[(s + period - 1) % period].past) { let e = s; while (rows[(e + 1) % period].past && e - s < period) e++; open.push([s, e]); }
    const by: Record<string, number> = {};
    for (const r of rows) if (!r.past) by[r.by ?? r.stuck ?? `? ${r.endAt}`] = (by[r.by ?? r.stuck ?? `? ${r.endAt}`] ?? 0) + 1;
    return { rows, pass: rows.filter((r) => r.past).length, of: period, open, by, str, sample: rows.find((r) => !r.past && r.hitTick === null) ?? null, passTicks: rows.find((r) => r.past)?.ticks ?? null };
  };
  /** A person who goes again after each set-back, `delay` ticks after it took him: how many tries until he is past, from each first start. */
  const chain = (m: ReturnType<typeof map>, delay: number) => {
    const tries: number[] = [];
    for (let s0 = 0; s0 < period; s0++) {
      let s = s0; let n = 1;
      while (!m.rows[s % period].past && n < 200) { const h = m.rows[s % period].hitTick; if (h === null) { n = 999; break; } s = h + delay; n++; }
      tries.push(n);
    }
    return tries;
  };
  const wallX = (gap: number, side: number) => side * (lr.wallM - body / 2 - gap);
  const pierX = (gap: number, side: number) => side * (lr.pierM - body / 2 - gap);
  const side = Math.sign(lr.line[0][0]);
  const lineOf = (gap: number, s: number): [number, number][] => [[wallX(gap, s), lr.line[0][1]], [wallX(gap, s), lr.line[1][1]], [pierX(Math.min(gap, 0.02 + (lr.pierM - body / 2 - 0.02)), s), lr.line[2][1]], [pierX(Math.min(gap, 0.02 + (lr.pierM - body / 2 - 0.02)), s), lr.line[3][1]]];
  const lines: Record<string, [number, number][]> = {
    'the logged line': lr.line.map((p) => [p[0], p[1]] as [number, number]),
    'the same line on the other side': lineOf(0.02, -side),
    'along the wall, 0.10 m off it': lineOf(0.10, side),
    'along the wall, 0.20 m off it': lineOf(0.20, side),
    'along the wall, 0.30 m off it': lineOf(0.30, side),
    'straight down the middle': [[0, lr.line[3][1]]],
    'sill straight to the pier gap, then on': [[lr.line[2][0], lr.line[2][1]], [lr.line[3][0], lr.line[3][1]]],
  };
  const out: any = {
    standIn, period, hz, sill, body, walk: sources.config.walk.walkSpeedMps, run: (sources.config.walk as any).runSpeedMps,
    run_: { wallM: lr.wallM, pierM: lr.pierM, pierNearZ: lr.pierNearZ, pierFarZ: lr.pierFarZ, farSideZ: lr.farSideZ, line: lr.line, swing: lr.swing, logsZ: lr.logs.map((l) => [l.centre[2] + (l.length ?? 0) / 2, l.centre[2] - (l.length ?? 0) / 2]), preset: lr.preset },
    log1: { atWallSideExtremeTick: Array.from({ length: period }, (_, t) => t).reduce((a, t) => (side * swingAt(lr.swing, 0, t / hz) > side * swingAt(lr.swing, 0, a / hz) ? t : a), 0) },
    maps: {} as any, chains: {} as any,
  };
  // The maps are many: the fewest systems that play 12 starts as the whole site does are stepped; the check is printed.
  const few = [0, 6, 12, 18, 30, 36, 42, 60, 90, 120, 150, 174];
  const sig = (w: any) => { world = w; const t = Date.now(); const r = few.map((s) => one(lr.preset, s, lr.line, false)); return { ms: Date.now() - t, sig: JSON.stringify(r.map((x) => [x.past, x.hitTick, x.by, x.ticks])) }; };
  const full = sig(whole.world);
  out.check = { names: gatherSystems().map((x: any) => x.name), wholeMs: full.ms, tried: [] as any[], used: 'the whole site' };
  world = whole.world;
  for (const names of [['gate', 'logrun'], ['gate', 'logrun', 'roots'], ['gate', 'logrun', 'roots', 'waters'], ['gate', 'logrun', 'roots', 'waters', 'hands']]) {
    let got: any;
    try { const w = makeWorld(sources, gatherSystems().filter((x: any) => names.includes(x.name))); got = sig(w); if (got.sig === full.sig) { out.check.tried.push({ names, ms: got.ms, same: true }); out.check.used = names.join(', '); world = w; break; } out.check.tried.push({ names, ms: got.ms, same: false }); } catch (e) { out.check.tried.push({ names, fault: (e as Error).message.slice(0, 120) }); }
    world = whole.world;
  }
  console.log('CHECK', JSON.stringify(out.check), full.sig);
  const presets = [lr.preset, lr.preset.replace(/sill$/, 'cut1'), lr.preset.replace(/sill$/, 'cut2')];
  for (const preset of presets) for (const [name, line] of Object.entries(lines)) for (const runs of [false, true]) {
    if (preset !== lr.preset && !['the logged line', 'straight down the middle'].includes(name)) continue;
    const key = `${preset} | ${name} | ${runs ? 'run' : 'walk'}`;
    let m: ReturnType<typeof map>;
    try { m = map(preset, line, runs); } catch (e) { out.maps[key] = { fault: (e as Error).message.slice(0, 200) }; continue; }
    out.maps[key] = { pass: m.pass, of: m.of, open: m.open, by: m.by, str: m.str, sample: m.sample, passTicks: m.passTicks, line };
    if (m.pass > 0 && m.rows.every((r) => r.past || r.hitTick !== null)) {
      const c: any = {};
      for (const delay of [0, 30, 60, 90, 120]) { const t = chain(m, delay); c[`again ${delay} ticks after the set-back`] = { most: Math.max(...t), mean: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(2), within3: t.filter((n) => n <= 3).length, never: t.filter((n) => n >= 200).length }; }
      out.chains[key] = c;
    }
  }
  return out;
}
