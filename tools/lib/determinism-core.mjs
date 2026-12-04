// What `npm run determinism` draws and how it reads what was drawn, with no browser: the order of its draws and the
// verdict over them. tools/determinism.mjs carries the plan out on the page; tests/tools/determinism-core.test.mjs
// holds both to their words.
import { createHash } from 'node:crypto';

// How often each frame is drawn alone, each time in a fresh browser process of its own. Neither changes a byte of a
// frame; they say how many fresh processes the proof asks, so they are named here and are no setting of the config.
// The plain run (the heavy test scene) keeps the one the kit's line was measured with: nine draws in four processes.
export const ALONE_PLAIN = 1;
// In the world each frame is drawn alone in two fresh processes in the place of one (the lead's note n2055, Dec 3,
// 2026): what the page draws there once hung on how the loads of its model files overlapped, which differs from one
// fresh process to the next, and one fresh draw beside process 1 let such a race pass by luck.
export const ALONE_IN_THE_WORLD = 2;

/** How often a frame is drawn alone where the flag `--alone` says nothing. */
export const aloneOf = ({ inWorld }) => (inWorld ? ALONE_IN_THE_WORLD : ALONE_PLAIN);

/** Reads `--alone <n>`: a whole number of 1 or more, or nothing. Throws in words on anything else. */
export function readAlone(flag, { inWorld }) {
  if (flag === undefined) return aloneOf({ inWorld });
  const n = typeof flag === 'string' && /^\d+$/.test(flag.trim()) ? Number(flag.trim()) : NaN;
  if (!Number.isInteger(n) || n < 1) throw new Error(`--alone takes a whole number of 1 or more: how often each frame is drawn alone, each time in a fresh browser process. It was given ${JSON.stringify(flag)}.`);
  return n;
}

/**
 * The draws of a run, in their order: process 1 draws the frames in a run and then out of order; then every frame is
 * drawn alone, `alone` times, each draw first thing in a fresh process of its own. The rounds go through the frames
 * one after another, so that two fresh draws of one frame never follow each other in one process or back to back.
 * Returns [{ process, how, frames }], one entry a stretch of draws in one process.
 */
export function planOf({ frames, alone }) {
  const reversed = [...frames].reverse();
  const outOfOrder = reversed.every((f, i) => f === frames[i]) ? [...frames.slice(1), frames[0]] : reversed;
  const plan = [{ process: 1, how: 'in a run', frames: [...frames] }, { process: 1, how: 'out of order', frames: outOfOrder }];
  let process = 1;
  for (let round = 0; round < alone; round += 1) {
    for (const index of frames) {
      process += 1;
      plan.push({ process, how: 'alone', frames: [index] });
    }
  }
  return plan;
}

const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex');

/**
 * The verdict over what was drawn. `draws` is [{ how, process, index, sha256, pixelSha256, seconds, png }], `takeIds`
 * the id the page gave the take in every process. A frame holds only when every draw of it is the same bytes; the take
 * hash is made from the first draw of each frame, as it always was. Returns { perFrame, problems, takeHash, differing },
 * `differing` the draws of every frame that did not hold, for the tool to keep unmarked.
 */
export function verdictOf({ frames, draws, takeIds }) {
  const problems = [];
  if (new Set(takeIds).size !== 1) problems.push(`The take made ${takeIds.length} times has ${new Set(takeIds).size} different ids.`);
  const perFrame = [];
  const differing = [];
  for (const index of frames) {
    const mine = draws.filter((d) => d.index === index);
    const first = mine[0];
    const same = mine.every((d) => d.png.equals(first.png));
    perFrame.push({ index, sha256: first.sha256, pixelSha256: first.pixelSha256, same, draws: mine.map((d) => ({ how: d.how, process: d.process, sha256: d.sha256, seconds: d.seconds })) });
    if (!same) {
      // Which bytes came how often, the commonest first: a race shows as two or three hashes over the fresh draws.
      const counts = new Map();
      for (const d of mine) counts.set(d.sha256, (counts.get(d.sha256) ?? 0) + 1);
      const said = [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([hash, n]) => `${hash} in ${n} of ${mine.length}`);
      problems.push(`Frame ${index} is not the same bytes in every draw: ${said.join(' / ')}.`);
      differing.push(...mine);
    }
  }
  const takeHash = sha256(Buffer.from(perFrame.map((f) => `${f.index}:${f.sha256}`).join('\n') + '\n', 'utf8'));
  return { perFrame, problems, takeHash, differing, pass: problems.length === 0 };
}

// The probe `--one-by-one`: the page's model files are held back and let through one after another, so that no two of
// their loads overlap. It is a probe and no proof: where the frames are the same bytes one by one and differ with the
// loads left free, what the page draws hangs on how its loads overlap (MEASURED Dec 3, 2026, on batch 15: one by one
// 4 of 4 fresh draws of frame 0 were one file; left free, 4 fresh draws gave two files).
// The model files: binary glTF, as kit/06-ASSETS.md has every model. The config holds no key for the ending.
export const MODEL_FILES = '**/*.glb';
// The probe waits by the clock, which no proof of the build does: until no model file has been asked for this long,
// the asks are taken to be all in; and each file is given this long in the page before the next is let through.
// Neither changes what a page draws from the same loads; they are the probe's own and no setting of the config.
export const ONE_BY_ONE_SETTLE_MS = 1500;
export const ONE_BY_ONE_GAP_MS = 700;

/**
 * Holds asks back and lets them through one after another. `take(ask)` is called for every ask (a route of the page);
 * an ask has `address` and `go()`, which lets it through and resolves when it has gone. When no ask has come for
 * `settleMs`, those waiting go in the order of their addresses, each followed by a wait of `gapMs`; an ask that comes
 * later waits for its own quiet and goes after those before it. `timers` is { set, clear }, the clock's by default and
 * a test's own in a test. Returns { take, went, idle }: `went` the addresses in the order they were let through,
 * `idle()` resolves when everything asked so far has gone.
 */
export function oneByOne({ settleMs = ONE_BY_ONE_SETTLE_MS, gapMs = ONE_BY_ONE_GAP_MS, timers = { set: setTimeout, clear: clearTimeout } } = {}) {
  const waiting = [];
  const went = [];
  let quiet = null;
  // What stands open while asks wait for their quiet: `idle()` waits for it, so that nothing is taken as gone too early.
  let open = null;
  let line = Promise.resolve();
  const drain = async () => {
    const list = waiting.splice(0).sort((a, b) => (a.address < b.address ? -1 : a.address > b.address ? 1 : 0));
    for (const ask of list) {
      await ask.go();
      went.push(ask.address);
      await new Promise((ok) => timers.set(ok, gapMs));
    }
  };
  const take = (ask) => {
    waiting.push(ask);
    if (quiet !== null) timers.clear(quiet);
    if (open === null) { let done; const promise = new Promise((ok) => { done = ok; }); open = { promise, done }; }
    quiet = timers.set(() => {
      const mine = open;
      quiet = null;
      open = null;
      line = line.then(drain).then(mine.done);
    }, settleMs);
  };
  const idle = async () => {
    while (open !== null) await open.promise;
    await line;
  };
  return { take, went, idle, waiting: () => waiting.length };
}
