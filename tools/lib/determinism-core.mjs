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
