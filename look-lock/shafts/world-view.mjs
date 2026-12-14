// Draws one judged view of the world at a list of ticks, each frame from the page's own call `still(view, { tick })`,
// with a record. A working tool of the look builder for the check clips of the helper's notes n4827 and n4831; it
// stands on no branch of the product, changes nothing and draws nothing on any frame.
//
//   node out/work/looklock/world-view.mjs --view boardwalk.look --tier preview --ticks 479,494 --out out/work/looklock/x
//   --from 479 --step 15 --count 33     the ticks as a row in place of --ticks
//   --alone sun                         the page's `light` view with that light group alone
//   --diagnostic water                  another view of the page's own list
//   --fresh                             a fresh page for every frame (a frame drawn alone)
//
// The page is the one `npm run still` opens: dist/ served on this machine, in capture, with ?scene=world. Nothing is
// drawn where the page's commit is not the tree's head or the tree is not clean. Before every frame the free space
// of both disks is read: a run does not start under START, and stops under STOP. It removes nothing: a folder that
// holds a frame of the same name is refused.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statfsSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { encodePng, openShowcase, recordOf, sha256 } from '../../../tools/lib/capture.mjs';
import { readConfig, readFlags, rootPath } from '../../../tools/lib/config.mjs';

const START = { workMb: 800, memoryMb: 2400 }; // the helper's note n4832, point 1
const STOP = { workMb: 500, memoryMb: 2300 }; // rule 10 for the work disk; the note n4831, X1, for the memory disk
const freeMb = (path) => { const s = statfsSync(path); return Math.floor((s.bavail * s.bsize) / 1048576); };
const both = () => ({ workMb: freeMb(rootPath()), memoryMb: freeMb('/dev/shm') });
const git = (...args) => execFileSync('git', args, { cwd: rootPath(), encoding: 'utf8' }).trim();

const { flags } = readFlags(process.argv.slice(2), ['view', 'tier', 'ticks', 'from', 'step', 'count', 'out', 'alone', 'diagnostic', 'fresh', 'scratch']);
const config = readConfig();
const view = flags.view;
if (typeof view !== 'string' || !config.views[view]) throw new Error('--view takes a view of the config.');
const tier = typeof flags.tier === 'string' ? flags.tier : 'preview';
if (!config.tiers[tier]) throw new Error(`--tier ${tier} is not a tier.`);
const ticks = typeof flags.ticks === 'string'
  ? flags.ticks.split(',').map(Number)
  : Array.from({ length: Number(flags.count) }, (_, i) => Number(flags.from) + i * Number(flags.step));
if (!ticks.length || ticks.some((t) => !Number.isInteger(t) || t < 0)) throw new Error('The ticks are whole numbers of 0 or more: --ticks a,b,c or --from, --step, --count.');
const out = resolve(String(flags.out));
if (!out.startsWith(rootPath('out', 'work'))) throw new Error('--out must be a folder under out/work/.');
const group = typeof flags.alone === 'string' ? flags.alone : null;
const diagnostic = group !== null ? 'light' : typeof flags.diagnostic === 'string' ? flags.diagnostic : null;
const fresh = flags.fresh === true;
const { width, height } = config.formats.preview;
const tickHz = config.clock.tickHz;

const head = git('rev-parse', 'HEAD');
const statusLines = git('status', '--porcelain').split('\n').filter(Boolean).length;
// A scratch draw (the helper's note n4895, point 2): --scratch names a JSON list of the files laid over the head as
// plain files, each { path, blob }. The tree may then differ from the head by exactly those paths, each holding
// exactly that blob, and the page must say it was built from the head with a tree that is not clean. Without the
// switch a tree that is not clean is refused, as before.
const scratch = typeof flags.scratch === 'string' ? JSON.parse(readFileSync(resolve(flags.scratch), 'utf8')) : null;
if (scratch === null) {
  if (statusLines !== 0) throw new Error(`The tree is not clean: ${statusLines} lines of git status. Nothing is drawn.`);
} else {
  const dirty = git('status', '--porcelain', '--untracked-files=all').split('\n').filter(Boolean).map((l) => l.replace(/^\s*\S+\s+/, '')).sort();
  const laid = scratch.map((f) => f.path).sort();
  if (JSON.stringify(dirty) !== JSON.stringify(laid)) throw new Error(`A scratch draw: the tree differs from its head by ${dirty.join(', ') || 'nothing'}; the list names ${laid.join(', ')}. Nothing is drawn.`);
  for (const f of scratch) if (git('hash-object', f.path) !== f.blob) throw new Error(`A scratch draw: ${f.path} does not hold the blob ${f.blob}. Nothing is drawn.`);
}
mkdirSync(out, { recursive: true });
const nameOf = (tick) => `f-${String(tick).padStart(5, '0')}.png`;
for (const t of ticks) if (existsSync(join(out, nameOf(t)))) throw new Error(`${relative(rootPath(), join(out, nameOf(t)))} stands already. Nothing is written over.`);

const before = both();
if (before.workMb < START.workMb || before.memoryMb < START.memoryMb) {
  console.log(`world-view: not started: free work ${before.workMb} MB, memory ${before.memoryMb} MB (the lines are ${START.workMb} and ${START.memoryMb}).`);
  process.exit(6);
}

const open = async () => {
  const session = await openShowcase({ mode: 'capture', width, height, tier, query: { scene: 'world' } });
  const pageCommit = session.info?.hashes?.commit ?? null;
  if (pageCommit !== head || session.info?.hashes?.commitDirty !== (scratch !== null)) {
    await session.close();
    throw new Error(`dist/ was built from ${pageCommit} (dirty: ${session.info?.hashes?.commitDirty}); the tree's head is ${head}. Nothing is drawn.`);
  }
  if (session.info?.world?.drawn !== true) { await session.close(); throw new Error('The page does not draw the world.'); }
  return session;
};

const started = Date.now();
let session = await open();
const first = recordOf(session, {});
const frames = [];
let least = { ...before };
let stopped = null;
try {
  for (const tick of ticks) {
    const free = both();
    least = { workMb: Math.min(least.workMb, free.workMb), memoryMb: Math.min(least.memoryMb, free.memoryMb) };
    if (free.workMb < STOP.workMb || free.memoryMb < STOP.memoryMb) { stopped = `stopped before tick ${tick}: free work ${free.workMb} MB, memory ${free.memoryMb} MB`; break; }
    if (fresh && frames.length) { await session.close(); session = await open(); }
    const t0 = process.hrtime.bigint();
    const got = await session.page.evaluate(async ({ tier, width, height, diagnostic, group, view, tick }) => {
      const s = window.showcase;
      s.setFormat({ width, height });
      s.setTier(tier);
      const set = s.setDiagnostic(diagnostic, group);
      const t = performance.now();
      await s.still(view, { tick });
      const pageDrawMs = performance.now() - t;
      return { ...s.pixels(), pageDrawMs, set };
    }, { tier, width, height, diagnostic, group, view, tick });
    const seconds = Number(process.hrtime.bigint() - t0) / 1e9;
    const rgb = Buffer.from(got.base64, 'base64');
    const png = encodePng(rgb, got.width, got.height);
    writeFileSync(join(out, nameOf(tick)), png);
    const r = got.record ?? {};
    frames.push({
      file: nameOf(tick), tick, secondsOfTheRun: +((tick - ticks[0]) / tickHz).toFixed(4), sha256: sha256(png), pixelSha256: sha256(rgb), bytes: png.length,
      width: got.width, height: got.height, seconds: +seconds.toFixed(3), pageDrawSeconds: +(got.pageDrawMs / 1000).toFixed(3),
      page: { view: r.view ?? null, tick: r.tick ?? null, state: r.state ?? null, tickAsked: r.tickAsked ?? null, ofState: r.ofState ?? null, tier: r.tier ?? null, samples: r.samples ?? null, diagnostic: r.diagnostic ?? null, lightGroup: got.set?.lightGroup ?? null, standIn: r.standIn ?? null, standIns: Array.isArray(r.standIns) ? r.standIns.length : null, carriedLight: r.carriedLight ?? null, camera: r.camera ?? null },
    });
    console.log(`world-view: ${nameOf(tick)} tick ${tick} ${seconds.toFixed(1)} s sha256 ${sha256(png).slice(0, 16)} free work ${free.workMb} MB memory ${free.memoryMb} MB`);
  }
} finally {
  await session.close().catch(() => undefined);
}
const after = both();
const steps = ticks.slice(1).map((t, i) => t - ticks[i]);
const even = steps.length > 0 && steps.every((s) => s === steps[0]);
const record = {
  scratch: scratch === null ? null : { what: 'a scratch draw: the head with these files laid over it as plain files, nothing committed; the page was built from that tree', laid: scratch },
  what: 'frames of one judged view of the world at a list of ticks; each frame by the page\'s call still(view, { tick }), which makes the world anew from the preset of the view\'s state and steps it to the tick; a working record, not the film',
  tool: 'out/work/looklock/world-view.mjs (the look builder\'s; on the report branch beside this record)',
  command: process.argv.slice(2).join(' '),
  commit: head, cleanTree: statusLines === 0, statusLines,
  view, tier, samples: frames[0]?.page.samples ?? null, width, height, diagnostic, lightGroup: group, freshPageForEveryFrame: fresh,
  ticks: frames.map((f) => f.tick), ticksAsked: ticks, tickHz, secondsBetweenFrames: even ? steps[0] / tickHz : null, ticksBetweenFrames: even ? steps[0] : steps,
  framesDrawn: frames.length, framesAsked: ticks.length, stopped,
  secondsOfTheWholeRun: +((Date.now() - started) / 1000).toFixed(1),
  freeBefore: before, freeLeastReadBeforeAFrame: least, freeAfter: after, lines: { start: START, stop: STOP },
  bytesOfTheFrames: frames.reduce((s, f) => s + f.bytes, 0),
  ...first,
  frames,
};
writeFileSync(join(out, 'record.json'), JSON.stringify(record, null, 1) + '\n');
console.log(`world-view: ${frames.length} of ${ticks.length} frames -> ${relative(rootPath(), out)}; ${record.secondsOfTheWholeRun} s; free work ${after.workMb} MB, memory ${after.memoryMb} MB${stopped ? `; ${stopped}` : ''}`);
process.exit(stopped ? 7 : 0);
