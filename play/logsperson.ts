// Reads only; draws no picture; changes no file of the repo. The log run for a person who stands at the wall before the first log,
// watches it, and goes: which ticks of the swing let him through; what 100 untimed tries meet; and the same with one number of the
// config changed in memory only (nothing is written).
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
import { logRunOf, swingAt } from '../../../../src/walk/logline.ts';
import { playList } from '../../../../src/walk/play.ts';
import { INPUT_LIST_FORMAT } from '../../../../src/walk/inputs.ts';

export function run(root: string): unknown {
  const base = readWalkSources(root);
  const names = ['gate', 'logrun']; // the fewest systems that play the log lists as the whole site does (logsmap.log, CHECK)
  const study = (change: (config: any) => void, what: string, full = false) => {
    const config = structuredClone(base.config) as any; change(config);
    const sources = { ...base, config };
    const world = makeWorld(sources, gatherSystems().filter((x: any) => names.includes(x.name)));
    const lr = logRunOf(sources);
    const hz = config.clock.tickHz; const period = Math.round(lr.swing.seconds * hz);
    const sideOf = Math.sign(lr.line[0][0]);
    const play = (preset: string, steps: any[]) => {
      const played = playList(world, { format: INPUT_LIST_FORMAT, what: 'a try', preset, steps } as any, true);
      const back = played.events.find((e: any) => e.kind === 'setBack') as any;
      const touch = played.events.find((e: any) => e.kind === 'touch') as any;
      const w = played.state.walker;
      const stuck = played.steps.findIndex((s) => s.end !== 'done' && s.end !== 'set back');
      return { past: !back && !touch && stuck < 0 && w.feet[2] <= lr.farSideZ, hitTick: back ? back.tick : null, by: back?.by ?? touch?.by ?? null, stuck: stuck < 0 ? null : `${stuck + 1} ${played.steps[stuck].end}`, first: played.steps[0].ticks };
    };
    const open = (rows: boolean[]) => { const o: [number, number][] = []; const n = rows.length; if (rows.every(Boolean)) return [[0, n - 1]]; for (let s = 0; s < n; s++) if (rows[s] && !rows[(s + n - 1) % n]) { let e = s; while (rows[(e + 1) % n]) e++; o.push([s, e]); } return o; };
    const stepOf = full ? 1 : 3;
    /** From the sill, leaving at tick s of the swing, along the line without a stop. */
    const sill = (preset: string, side: number, runs: boolean) => {
      const line = lr.line.map(([x, z]) => [side * Math.abs(x), z]);
      const rows: boolean[] = []; const hits: (number | null)[] = [];
      for (let s = 0; s < period; s += stepOf) { const r = play(preset, [{ do: 'wait', seconds: s / hz }, ...line.map((p) => ({ do: 'walk to', p, run: runs }))]); for (let k = 0; k < stepOf; k++) { rows.push(r.past); hits.push(r.hitTick); } }
      return { rows, hits };
    };
    /** From the wall before the first log, where he stands and watches: he leaves it at tick g of the swing. */
    const wall = (preset: string, side: number, runs: boolean) => {
      const line = lr.line.map(([x, z]) => [side * Math.abs(x), z]);
      const rows: boolean[] = new Array(period).fill(false); const by: Record<string, number> = {}; let arrive = 0; let standsSafe = true;
      for (let w = 0; w < period; w += stepOf) {
        const r = play(preset, [{ do: 'walk to', p: line[0] }, { do: 'wait', seconds: w / hz }, ...line.slice(1).map((p) => ({ do: 'walk to', p, run: runs }))]);
        arrive = r.first; const g = (r.first + w) % period;
        for (let k = 0; k < stepOf; k++) rows[(g + k) % period] = r.past;
        if (!r.past) by[r.by ?? r.stuck ?? '?'] = (by[r.by ?? r.stuck ?? '?'] ?? 0) + stepOf;
        if (r.hitTick !== null && r.hitTick <= r.first + w) standsSafe = false;
      }
      // Does standing at the wall spot for two whole swings get him hit?
      const stand = play(preset, [{ do: 'walk to', p: line[0] }, { do: 'wait', seconds: 2 * lr.swing.seconds }]);
      return { rows, by, arrive, standsUntouched: stand.hitTick === null && standsSafe };
    };
    // Where log 1 is nearest the wall of a side: the tick of the swing.
    const nearest = (side: number) => Array.from({ length: period }, (_, t) => t).reduce((a, t) => (side * swingAt(lr.swing, 0, t / hz) > side * swingAt(lr.swing, 0, a / hz) ? t : a), 0);
    const res: any = { what, period, line: lr.line, log1NearestRightWallTick: nearest(sideOf), log1NearestOtherWallTick: nearest(-sideOf) };
    const share = (rows: boolean[]) => `${rows.filter(Boolean).length} of ${rows.length}`;
    const s3 = sill(lr.preset, sideOf, false);
    res.sill = { walk: { pass: share(s3.rows), open: open(s3.rows) } };
    const wr = wall(lr.preset, sideOf, false); const wl = wall(lr.preset, -sideOf, false);
    const rel = (o: [number, number][], n: number) => o.map(([a, b]) => [+(((a - n + period) % period) / hz).toFixed(2), +((((a - n + period) % period) + (b - a)) / hz).toFixed(2)]);
    res.wall = {
      right: { pass: share(wr.rows), open: open(wr.rows), secondsAfterLog1NearestHim: rel(open(wr.rows), nearest(sideOf)), by: wr.by, arrivesAfterTicks: wr.arrive, standsUntouched: wr.standsUntouched },
      left: { pass: share(wl.rows), open: open(wl.rows), secondsAfterLog1NearestHim: rel(open(wl.rows), nearest(-sideOf)), by: wl.by, standsUntouched: wl.standsUntouched },
    };
    // A person at the right wall who goes a set time after the first log was nearest him: which delays pass.
    if (full) {
      const n = nearest(sideOf);
      res.delays = Array.from({ length: 16 }, (_, i) => i * 0.1).map((d) => `${d.toFixed(1)} s: ${wr.rows[(n + Math.round(d * hz)) % period] ? 'past' : 'hit'}`);
      // 100 tries with no timing: each leaves the wall spot at a tick of the swing drawn from a seeded stream (mulberry32, the config's seed).
      let a = (config.seed >>> 0) || 1; const rnd = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const tries = Array.from({ length: 100 }, () => wr.rows[Math.floor(rnd() * period)]);
      let longest = 0; let runNow = 0; for (const ok of tries) { runNow = ok ? 0 : runNow + 1; longest = Math.max(longest, runNow); }
      res.untimed100 = { passed: tries.filter(Boolean).length, longestRunOfFails: longest, str: tries.map((x) => (x ? 'o' : 'x')).join('') };
      // From the sill with the key held over each set-back (he goes again the tick it takes him): tries until past, from each first start.
      const t: number[] = [];
      for (let s0 = 0; s0 < period; s0++) { let s = s0; let k = 1; while (!s3.rows[s % period] && k < 50) { const h = s3.hits[s % period]; if (h === null) { k = 99; break; } s = h; k++; } t.push(k); }
      res.keyHeld = { mostTries: Math.max(...t), within3: t.filter((k) => k <= 3).length, of: period };
      for (const preset of [lr.preset.replace(/sill$/, 'cut1'), lr.preset.replace(/sill$/, 'cut2')]) {
        const r = wall(preset, sideOf, false); const l = wall(preset, -sideOf, false); const rr = wall(preset, sideOf, true);
        res[preset] = { right: { pass: share(r.rows), open: open(r.rows), by: r.by }, left: { pass: share(l.rows), open: open(l.rows), by: l.by }, rightRunning: { pass: share(rr.rows), open: open(rr.rows) } };
      }
      const run3 = wall(lr.preset, sideOf, true);
      res.wall.rightRunning = { pass: share(run3.rows), open: open(run3.rows), by: run3.by };
    }
    return res;
  };
  const out: any = { names, studies: [] };
  const say = (r: any) => { out.studies.push(r); console.log(JSON.stringify(r)); };
  say(study(() => undefined, 'as the config stands', true));
  for (const v of [3.5, 4, 4.5, 5, 6]) say(study((c) => { c.walk.build.logSwingSeconds = v; }, `walk.build.logSwingSeconds ${v} (it stands at 3)`));
  for (const v of [0.1, 0.05, 0]) say(study((c) => { c.walk.build.logSpikeReachM = v; }, `walk.build.logSpikeReachM ${v} (it stands at 0.15)`));
  for (const v of [[0, 0.5, 0], [0, 0.487, 0.0], [0, 0.25, 0.5], [0, 0, 0]]) say(study((c) => { c.walk.build.logSwingPhaseTurns = v; }, `walk.build.logSwingPhaseTurns ${JSON.stringify(v)} (it stands at [0,0.487,0.974])`));
  return out;
}
