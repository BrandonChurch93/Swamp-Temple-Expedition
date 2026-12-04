// Tests of what `npm run determinism` draws and how it reads it (tools/lib/determinism-core.mjs), with no browser:
// the order of the draws, and the verdict over draws that a made-up page hands back.
import { describe, expect, it } from 'vitest';
import { ALONE_IN_THE_WORLD, ALONE_PLAIN, MODEL_FILES, ONE_BY_ONE_GAP_MS, ONE_BY_ONE_SETTLE_MS, aloneOf, oneByOne, planOf, readAlone, verdictOf } from '../../tools/lib/determinism-core.mjs';

const frames = [0, 45, 90];
const bytes = (word) => Buffer.from(word, 'utf8');
/** Carries a plan out on a made-up page: `page(process, index, how)` gives the bytes of a draw. */
const drawn = (plan, page) => plan.flatMap((step) => step.frames.map((index) => {
  const png = page(step.process, index, step.how);
  return { how: step.how, process: step.process, index, sha256: `sha:${png.toString('utf8')}`, pixelSha256: `pixels:${png.toString('utf8')}`, seconds: 0, png };
}));
const idsOf = (plan) => [...new Set(plan.map((step) => step.process))].map(() => 'take-1');
const steady = (process, index) => bytes(`frame ${index}`);

describe('the draws of npm run determinism', () => {
  it('draws the frames in a run and out of order in process 1, then each frame alone, first thing in a fresh process of its own', () => {
    const plan = planOf({ frames, alone: aloneOf({ inWorld: false }) });
    expect(plan.slice(0, 2)).toEqual([{ process: 1, how: 'in a run', frames: [0, 45, 90] }, { process: 1, how: 'out of order', frames: [90, 45, 0] }]);
    expect(plan.slice(2)).toEqual([{ process: 2, how: 'alone', frames: [0] }, { process: 3, how: 'alone', frames: [45] }, { process: 4, how: 'alone', frames: [90] }]);
    // Nine draws in four processes: the plain run as the kit's line was measured.
    expect(plan.reduce((n, step) => n + step.frames.length, 0)).toBe(9);
    // A list that reads the same backwards is still drawn in another order the second time.
    expect(planOf({ frames: [3, 3], alone: 1 })[1].frames).toEqual([3, 3]);
    expect(planOf({ frames: [3, 7, 3], alone: 1 })[1].frames).toEqual([7, 3, 3]);
  });

  it('draws each frame alone in two fresh processes in the world, each a process of its own that draws nothing else (the lead\'s note n2055)', () => {
    expect(ALONE_PLAIN).toBe(1);
    expect(ALONE_IN_THE_WORLD).toBe(2);
    expect(aloneOf({ inWorld: true })).toBe(ALONE_IN_THE_WORLD);
    const plan = planOf({ frames, alone: aloneOf({ inWorld: true }) });
    const alone = plan.filter((step) => step.how === 'alone');
    expect(alone.map((step) => step.frames)).toEqual([[0], [45], [90], [0], [45], [90]]);
    expect(alone.map((step) => step.process)).toEqual([2, 3, 4, 5, 6, 7]);
    for (const index of frames) expect(alone.filter((step) => step.frames[0] === index)).toHaveLength(ALONE_IN_THE_WORLD);
    expect(plan.reduce((n, step) => n + step.frames.length, 0)).toBe(12);
  });

  it('takes a number of fresh draws from --alone, for a probe, and refuses in words what is no whole number of 1 or more', () => {
    expect(readAlone(undefined, { inWorld: true })).toBe(ALONE_IN_THE_WORLD);
    expect(readAlone(undefined, { inWorld: false })).toBe(ALONE_PLAIN);
    expect(readAlone('6', { inWorld: true })).toBe(6);
    expect(planOf({ frames: [0, 45], alone: 6 }).filter((step) => step.how === 'alone' && step.frames[0] === 0)).toHaveLength(6);
    for (const bad of ['0', '-2', '1.5', 'many', '', true]) expect(() => readAlone(bad, { inWorld: true })).toThrow(/--alone takes a whole number of 1 or more/);
  });
});

describe('the verdict of npm run determinism', () => {
  it('passes where every draw of every frame is the same bytes, and makes the take hash from the frames in the order asked', () => {
    const plan = planOf({ frames, alone: ALONE_IN_THE_WORLD });
    const got = verdictOf({ frames, draws: drawn(plan, steady), takeIds: idsOf(plan) });
    expect(got.pass).toBe(true);
    expect(got.problems).toEqual([]);
    expect(got.differing).toEqual([]);
    expect(got.perFrame.map((f) => [f.index, f.same, f.draws.length])).toEqual([[0, true, 4], [45, true, 4], [90, true, 4]]);
    const other = verdictOf({ frames: [90, 45, 0], draws: drawn(planOf({ frames: [90, 45, 0], alone: 1 }), steady), takeIds: ['take-1', 'take-1'] });
    expect(other.takeHash).not.toBe(got.takeHash);
    // The hash rests on the frames' bytes alone, not on how often each was drawn.
    expect(verdictOf({ frames, draws: drawn(planOf({ frames, alone: 1 }), steady), takeIds: ['take-1'] }).takeHash).toBe(got.takeHash);
  });

  // The race of batch 15 (MEASURED Dec 3, 2026): fresh draws of frame 0 gave three different files, by how the loads
  // of the model files overlapped. A page whose SECOND fresh process draws a frame otherwise is found only by the
  // second fresh draw: with one fresh draw a frame this run passes, and that is what the broken copy of the plan does.
  it('fails on a page whose second fresh process draws a frame otherwise, which one fresh draw a frame lets pass', () => {
    const races = (process, index) => bytes(index === 0 && process === 5 ? 'frame 0, the loads overlapped otherwise' : `frame ${index}`);
    const plan = planOf({ frames, alone: aloneOf({ inWorld: true }) });
    const got = verdictOf({ frames, draws: drawn(plan, races), takeIds: idsOf(plan) });
    expect(got.pass).toBe(false);
    expect(got.perFrame.map((f) => f.same)).toEqual([false, true, true]);
    expect(got.problems).toEqual(['Frame 0 is not the same bytes in every draw: sha:frame 0 in 3 of 4 / sha:frame 0, the loads overlapped otherwise in 1 of 4.']);
    expect(got.differing.map((d) => [d.index, d.process, d.how])).toEqual([[0, 1, 'in a run'], [0, 1, 'out of order'], [0, 2, 'alone'], [0, 5, 'alone']]);
    // The same page under one fresh draw a frame: nothing is found. This is why the world's run asks two.
    const once = planOf({ frames, alone: ALONE_PLAIN });
    expect(verdictOf({ frames, draws: drawn(once, races), takeIds: idsOf(once) }).pass).toBe(true);
  });

  it('fails on a frame that differs in process 1 alone, on a take made with another id, and says which bytes came how often', () => {
    const plan = planOf({ frames, alone: 6 });
    const page = (process, index) => bytes(index !== 45 ? `frame ${index}` : process === 1 ? 'a' : process % 2 === 0 ? 'b' : 'c');
    const got = verdictOf({ frames, draws: drawn(plan, page), takeIds: idsOf(plan) });
    expect(got.problems).toEqual(['Frame 45 is not the same bytes in every draw: sha:b in 3 of 8 / sha:c in 3 of 8 / sha:a in 2 of 8.']);
    const ids = verdictOf({ frames, draws: drawn(planOf({ frames, alone: 1 }), steady), takeIds: ['take-1', 'take-1', 'take-2', 'take-1'] });
    expect(ids.pass).toBe(false);
    expect(ids.problems).toEqual(['The take made 4 times has 2 different ids.']);
  });
});

describe('the probe that lets the model files through one by one', () => {
  // A clock of the test's own: nothing here waits on wall time. `fire(ms)` runs the oldest waiting timer of that length.
  const clock = () => {
    const set = [];
    let id = 0;
    const timers = { set: (run, ms) => { id += 1; set.push({ id, run, ms }); return id; }, clear: (which) => { const at = set.findIndex((t) => t.id === which); if (at >= 0) set.splice(at, 1); } };
    const fire = async (ms) => { const at = set.findIndex((t) => t.ms === ms); if (at < 0) throw new Error(`no timer of ${ms} ms waits`); set.splice(at, 1)[0].run(); for (let i = 0; i < 20; i += 1) await Promise.resolve(); };
    return { timers, fire, waiting: (ms) => set.filter((t) => t.ms === ms).length };
  };
  const asks = (gone) => (address) => ({ address, go: async () => { gone.push(address); } });

  it('holds every ask until no new one has come for the settle time, then lets them through in the order of their addresses, one a gap', async () => {
    const { timers, fire, waiting } = clock();
    const gone = [];
    const ask = asks(gone);
    const held = oneByOne({ settleMs: 5, gapMs: 3, timers });
    for (const address of ['/models/gate/roots.glb', '/models/boardwalk/deck.glb', '/models/gate/moss.glb']) held.take(ask(address));
    // Each new ask starts the quiet again: one settle timer waits, and nothing has gone.
    expect(waiting(5)).toBe(1);
    expect(gone).toEqual([]);
    expect(held.waiting()).toBe(3);
    await fire(5);
    // The first has gone, and the second waits for the first one's gap: no two loads overlap.
    expect(gone).toEqual(['/models/boardwalk/deck.glb']);
    expect(waiting(3)).toBe(1);
    await fire(3);
    expect(gone).toEqual(['/models/boardwalk/deck.glb', '/models/gate/moss.glb']);
    await fire(3);
    expect(gone).toEqual(['/models/boardwalk/deck.glb', '/models/gate/moss.glb', '/models/gate/roots.glb']);
    await fire(3);
    await held.idle();
    expect(held.went).toEqual(gone);
    expect(held.waiting()).toBe(0);
  });

  it('lets a later ask through after those before it, and is idle only when everything asked has gone', async () => {
    const { timers, fire } = clock();
    const gone = [];
    const ask = asks(gone);
    const held = oneByOne({ settleMs: 5, gapMs: 3, timers });
    held.take(ask('/models/b.glb'));
    let idle = false;
    const waits = held.idle().then(() => { idle = true; });
    await fire(5);
    // While the first one's gap runs a second file is asked for, with an address that sorts before it: it goes after.
    held.take(ask('/models/a.glb'));
    await fire(5);
    expect(gone).toEqual(['/models/b.glb']);
    expect(idle).toBe(false);
    await fire(3);
    expect(gone).toEqual(['/models/b.glb', '/models/a.glb']);
    expect(idle).toBe(false);
    await fire(3);
    await waits;
    expect(idle).toBe(true);
    expect(held.went).toEqual(['/models/b.glb', '/models/a.glb']);
  });

  it('names its files and its two waits, which are the probe\'s own and by the clock', () => {
    expect(MODEL_FILES).toBe('**/*.glb');
    expect(ONE_BY_ONE_SETTLE_MS).toBeGreaterThan(ONE_BY_ONE_GAP_MS);
    expect(ONE_BY_ONE_GAP_MS).toBeGreaterThan(0);
  });
});
