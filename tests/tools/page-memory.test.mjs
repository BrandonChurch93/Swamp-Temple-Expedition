// Tests of the memory a page of the world holds and of the gate before a page is opened (tools/lib/page-memory.mjs):
// the lead's ruling FC-15 of Dec 14, 2026, point 4 ("Row 31: yes, in the trial path only, with stand-in tests").
// Nothing is drawn, no browser is started, no picture is opened and no memory is filled: the free memory of the
// machine is a stand-in, a number handed in by the case.
import { describe, expect, it } from 'vitest';
import { afterEach, vi } from 'vitest';
import { readConfig } from '../../tools/lib/config.mjs';
import { MEMORY_SOURCES, PAGE_MEMORY_AT, availableMemory, availableMemoryGb, lanesThatFit, pageGate, pageMemoryGb, pagesThatFit, sourceWords } from '../../tools/lib/page-memory.mjs';

const real = readConfig();
/** Lets every promise that can go on, go on. */
const settle = async () => { for (let i = 0; i < 20; i += 1) await Promise.resolve(); };
/** What became of a promise so far: 'waits', or what it resolved or rejected with. */
const stateOf = async (promise) => { let state = 'waits'; promise.then(() => { state = 'passed'; }, (error) => { state = error.message; }); await settle(); return state; };

describe('the memory of one page, as the config names it', () => {
  it('is read at tools.film.trial.pageMemoryGb and nowhere else, and the tree\'s number lies above what a page was measured to hold', () => {
    expect(PAGE_MEMORY_AT).toBe('tools.film.trial.pageMemoryGb');
    expect(pageMemoryGb(real)).toBe(real.tools.film.trial.pageMemoryGb);
    // MEASURED on the cloud machine, Dec 14, 2026: a page held 4.36 to 4.72 GB while it drew.
    expect(pageMemoryGb(real)).toBeGreaterThanOrEqual(4.72);
    expect(pageMemoryGb({ tools: { film: { trial: { pageMemoryGb: 6.5 } } } })).toBe(6.5);
  });

  it('throws in words where the config names none: no number of the tool stands in', () => {
    for (const config of [{}, { tools: { film: {} } }, { tools: { film: { trial: {} } } }, { tools: { film: { trial: { pageMemoryGb: null } } } }, { tools: { film: { trial: { pageMemoryGb: 0 } } } }, { tools: { film: { trial: { pageMemoryGb: -1 } } } }, { tools: { film: { trial: { pageMemoryGb: '5' } } } }, { tools: { film: { trial: { pageMemoryGb: NaN } } } }]) {
      expect(() => pageMemoryGb(config)).toThrow(/^tools\.film\.trial\.pageMemoryGb holds no number above 0/);
    }
  });
});

describe('the memory the machine can give', () => {
  it('reads the row MemAvailable of the machine\'s own table, in GB of 1024 MB', () => {
    const text = 'MemTotal:        8148172 kB\nMemFree:          812340 kB\nMemAvailable:    7340032 kB\nBuffers:           10000 kB\n';
    expect(availableMemoryGb({ read: () => text, free: () => { throw new Error('not asked'); } })).toBe(7);
  });

  it('takes what the system calls free where the table is not there or holds no such row', () => {
    const free = () => 3 * 1024 ** 3;
    expect(availableMemoryGb({ read: () => { throw new Error('no such file'); }, free })).toBe(3);
    expect(availableMemoryGb({ read: () => 'MemTotal: 8148172 kB\nMemFree: 812340 kB\n', free })).toBe(3);
    expect(availableMemoryGb({ read: () => null, free })).toBe(3);
  });

  it('throws where neither gives a number, and reads a number on this machine', () => {
    expect(() => availableMemoryGb({ read: () => '', free: () => undefined })).toThrow('the free memory of this machine could not be read');
    expect(() => availableMemoryGb({ read: () => '', free: () => -5 })).toThrow('the free memory of this machine could not be read');
    const here = availableMemoryGb();
    expect(Number.isFinite(here) && here > 0).toBe(true);
  });
});

describe('how many pages fit, and the lanes of a run', () => {
  it('counts whole pages: none below one page, one up to two, and so on', () => {
    expect([4.99, 5, 9.99, 10, 15.2, 0, -1].map((availableGb) => pagesThatFit({ availableGb, pageGb: 5 }))).toEqual([0, 1, 1, 2, 3, 0, 0]);
    expect(() => pagesThatFit({ availableGb: 8, pageGb: 0 })).toThrow(/^the memory of one page is a number above 0/);
    expect(() => pagesThatFit({ availableGb: NaN, pageGb: 5 })).toThrow('the free memory of this machine could not be read: no page is opened');
    expect(() => pagesThatFit({ availableGb: undefined, pageGb: 5 })).toThrow('the free memory of this machine could not be read: no page is opened');
  });

  it('gives the least of the flag, of the config\'s count and of what fits, and says which in words', () => {
    // The cloud machine as measured: 7 GB free, 5 GB a page, two processes allowed: one lane.
    expect(lanesThatFit({ asked: 2, processes: 2, availableGb: 7, pageGb: 5 })).toEqual({ lanes: 1, fit: 1, words: 'the lanes of this run are 1: the least of the flag (2), work.renderProcessesPerMachine (2) and what fits (7.00 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb), so 1 page(s) fit)' });
    // No flag: the config's count, where it fits.
    expect(lanesThatFit({ processes: 2, availableGb: 30, pageGb: 5 })).toMatchObject({ lanes: 2, fit: 6 });
    expect(lanesThatFit({ processes: 2, availableGb: 30, pageGb: 5 }).words).toBe('the lanes of this run are 2: the least of work.renderProcessesPerMachine (2) and what fits (30.00 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb), so 6 page(s) fit)');
    // The flag below the rest.
    expect(lanesThatFit({ asked: 1, processes: 2, availableGb: 30, pageGb: 5 }).lanes).toBe(1);
    // Never above the config's count, whatever the flag and the memory.
    expect(lanesThatFit({ asked: 4, processes: 2, availableGb: 64, pageGb: 5 }).lanes).toBe(2);
    expect(lanesThatFit({ asked: 3, processes: 4, availableGb: 11, pageGb: 5 }).lanes).toBe(2);
  });

  it('gives 0 lanes where not even one page fits, in words for the caller to refuse with', () => {
    expect(lanesThatFit({ asked: 1, processes: 2, availableGb: 3.5, pageGb: 5 })).toEqual({ lanes: 0, fit: 0, words: 'no page is opened: 3.50 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb), so 0 page(s) fit: not even one' });
  });

  it('throws on a count that is none', () => {
    expect(() => lanesThatFit({ asked: 1, processes: 0, availableGb: 8, pageGb: 5 })).toThrow(/work\.renderProcessesPerMachine/);
    for (const asked of [0, -1, 1.5, '2', null]) expect(() => lanesThatFit({ asked, processes: 2, availableGb: 8, pageGb: 5 })).toThrow(/^the lanes asked for are a whole number, 1 or more/);
  });
});

describe('the gate before a page is opened', () => {
  /** A machine of `total` GB free at rest in which every page open holds `held` GB at once. */
  const machine = ({ total, held = 0 }) => { const m = { total, held, gate: null, said: [] }; m.available = () => m.total - m.held * (m.gate ? m.gate.open() : 0); return m; };
  const gateOf = (m, pageGb = 5) => { m.gate = pageGate({ pageGb, available: m.available, say: (line) => m.said.push(line) }); return m.gate; };

  it('lets a page in where one fits, counts it open, and counts it closed at its release', async () => {
    const m = machine({ total: 7, held: 4.5 });
    const gate = gateOf(m);
    const release = await gate.enter('chunk a');
    expect(typeof release).toBe('function');
    expect(gate.open()).toBe(1);
    release();
    expect(gate.open()).toBe(0);
    expect(m.said).toEqual([]);
  });

  it('refuses in words where not even one page fits and none is open, and stands open for the next', async () => {
    const m = machine({ total: 3.5 });
    const gate = gateOf(m);
    await expect(gate.enter('chunk a')).rejects.toThrow('chunk a: no page is opened: 3.50 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb): not even one fits');
    expect(gate.open()).toBe(0);
    // A refused lane does not stand in the way of the next: memory came free, the next passes.
    m.total = 6;
    const release = await gate.enter('chunk b');
    expect(gate.open()).toBe(1);
    release();
  });

  it('refuses where the free memory could not be read', async () => {
    const gate = pageGate({ pageGb: 5, available: () => undefined });
    await expect(gate.enter('chunk a')).rejects.toThrow('chunk a: no page is opened: the free memory of this machine could not be read');
    expect(gate.open()).toBe(0);
  });

  it('holds a second page back where it does not fit beside the first, says so once, and lets it on when the first is closed', async () => {
    const m = machine({ total: 7, held: 4.5 });
    const gate = gateOf(m);
    const first = await gate.enter('chunk a');
    const second = gate.enter('chunk b');
    expect(await stateOf(second)).toBe('waits');
    expect(gate.open()).toBe(1);
    expect(m.said).toEqual(['chunk b waits: 1 page(s) are open and one more does not fit (2.50 GB free now, 2.00 GB by the reckoning of 5 GB a page, tools.film.trial.pageMemoryGb); it goes on when a page is closed']);
    first();
    const release = await second;
    expect(gate.open()).toBe(1);
    expect(m.said).toHaveLength(2);
    expect(m.said[1]).toBe('chunk b goes on: a page was closed and one fits now');
    release();
    expect(gate.open()).toBe(0);
  });

  it('reckons a page just opened at the config\'s number, though the machine does not show its memory yet', async () => {
    // The first page holds nothing yet: the machine still says 7 GB free. By the reckoning 7 less 5 is 2: no second page.
    const m = machine({ total: 7, held: 0 });
    const gate = gateOf(m);
    const first = await gate.enter('chunk a');
    expect(m.available()).toBe(7);
    const second = gate.enter('chunk b');
    expect(await stateOf(second)).toBe('waits');
    expect(m.said[0]).toMatch(/^chunk b waits: 1 page\(s\) are open and one more does not fit \(7\.00 GB free now, 2\.00 GB by the reckoning of 5 GB a page/);
    first();
    (await second)();
  });

  it('holds a page back by what the machine says too, where the pages hold more than the config\'s number', async () => {
    // 11 GB at rest, the page holds 6.5: by the reckoning 6 would be free, by the machine 4.5: no second page.
    const m = machine({ total: 11, held: 6.5 });
    const gate = gateOf(m);
    const first = await gate.enter('chunk a');
    const second = gate.enter('chunk b');
    expect(await stateOf(second)).toBe('waits');
    first();
    (await second)();
  });

  it('opens two at once where two fit, and holds the third', async () => {
    const m = machine({ total: 12, held: 4.5 });
    const gate = gateOf(m);
    const a = await gate.enter('chunk a');
    const b = await gate.enter('chunk b');
    expect(gate.open()).toBe(2);
    expect(m.said).toEqual([]);
    const third = gate.enter('chunk c');
    expect(await stateOf(third)).toBe('waits');
    b();
    const c = await third;
    expect(gate.open()).toBe(2);
    a(); c();
    expect(gate.open()).toBe(0);
  });

  it('lets the lanes pass in the order they came', async () => {
    const m = machine({ total: 7, held: 4.5 });
    const gate = gateOf(m);
    const passed = [];
    const first = await gate.enter('chunk a');
    const b = gate.enter('chunk b').then((release) => { passed.push('b'); return release; });
    const c = gate.enter('chunk c').then((release) => { passed.push('c'); return release; });
    await settle();
    expect(passed).toEqual([]);
    first();
    const releaseB = await b;
    await settle();
    expect(passed).toEqual(['b']);
    expect(gate.open()).toBe(1);
    releaseB();
    (await c)();
    expect(passed).toEqual(['b', 'c']);
    expect(gate.open()).toBe(0);
  });

  it('counts a release once: called twice it closes one page, not two', async () => {
    const m = machine({ total: 12, held: 4.5 });
    const gate = gateOf(m);
    const a = await gate.enter('chunk a');
    const b = await gate.enter('chunk b');
    a(); a(); a();
    expect(gate.open()).toBe(1);
    b();
    expect(gate.open()).toBe(0);
  });

  it('refuses a lane that waited where, with every page closed, not even one fits any more', async () => {
    const m = machine({ total: 7, held: 4.5 });
    const gate = gateOf(m);
    const first = await gate.enter('chunk a');
    const second = gate.enter('chunk b');
    expect(await stateOf(second)).toBe('waits');
    m.total = 4;
    first();
    await expect(second).rejects.toThrow('chunk b: no page is opened: 4.00 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb): not even one fits');
    expect(gate.open()).toBe(0);
  });

  it('is handed a number above 0 and a reader of the memory', () => {
    expect(() => pageGate({ pageGb: 0, available: () => 8 })).toThrow(/^the memory of one page is a number above 0/);
    expect(() => pageGate({ pageGb: 5 })).toThrow('the gate is handed the reader of the free memory (available)');
  });
});

// The lead's FC-21 of Dec 14, 2026, point 2b: the rule is as it was; the refusal and the hold say which number was
// read and from which of the two sources. One case for each source.
describe('which number was read, and from which of the two sources', () => {
  /** A gate whose reader gives `gbs` one after another (the last again and again), each from `source`. */
  const gateFrom = (source, gbs) => { const said = []; let at = 0; const gate = pageGate({ pageGb: 5, available: () => ({ gb: gbs[Math.min(at++, gbs.length - 1)], source }), say: (line) => said.push(line) }); return { gate, said }; };

  it('from the row MemAvailable of /proc/meminfo, where the machine has one: the reading, the refusal and the hold say so', async () => {
    const text = 'MemTotal:        8148172 kB\nMemFree:          812340 kB\nMemAvailable:    3670016 kB\n';
    const got = availableMemory({ read: () => text, free: () => { throw new Error('not asked'); } });
    expect(got).toEqual({ gb: 3.5, source: 'MemAvailable' });
    expect(MEMORY_SOURCES).toEqual({ row: 'MemAvailable', free: 'free' });
    const from = 'the 3.50 GB were read from the row MemAvailable of /proc/meminfo';
    expect(sourceWords(got)).toBe(from);
    // The refusal before the run: the same number, the same rule, and the source behind it.
    expect(lanesThatFit({ asked: 1, processes: 2, availableGb: got.gb, pageGb: 5, source: got.source })).toEqual({ lanes: 0, fit: 0, words: `no page is opened: 3.50 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb), so 0 page(s) fit: not even one; ${from}` });
    expect(lanesThatFit({ asked: 2, processes: 2, availableGb: 7, pageGb: 5, source: 'MemAvailable' }).words).toBe('the lanes of this run are 1: the least of the flag (2), work.renderProcessesPerMachine (2) and what fits (7.00 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb), so 1 page(s) fit); the 7.00 GB were read from the row MemAvailable of /proc/meminfo');
    // The refusal at the gate.
    const refused = gateFrom('MemAvailable', [3.5]);
    await expect(refused.gate.enter('chunk a')).rejects.toThrow(new Error(`chunk a: no page is opened: 3.50 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb): not even one fits; ${from}`));
    expect(refused.gate.open()).toBe(0);
    // The hold at the gate: 7 GB at rest, 2.5 GB once the first page holds its memory.
    const held = gateFrom('MemAvailable', [7, 2.5, 7]);
    const first = await held.gate.enter('chunk a');
    const second = held.gate.enter('chunk b');
    expect(await stateOf(second)).toBe('waits');
    expect(held.said).toEqual(['chunk b waits: 1 page(s) are open and one more does not fit (2.50 GB free now, 2.00 GB by the reckoning of 5 GB a page, tools.film.trial.pageMemoryGb); it goes on when a page is closed; the 2.50 GB were read from the row MemAvailable of /proc/meminfo']);
    first();
    (await second)();
    expect(held.said[1]).toBe('chunk b goes on: a page was closed and one fits now');
    expect(held.gate.open()).toBe(0);
  });

  it('from what the system calls free, where the machine has no such row: the reading, the refusal and the hold say so, and that it is commonly far less', async () => {
    const free = () => 3.5 * 1024 ** 3;
    for (const read of [() => { throw new Error('no such file'); }, () => 'MemTotal: 8148172 kB\nMemFree: 812340 kB\n', () => null]) {
      expect(availableMemory({ read, free })).toEqual({ gb: 3.5, source: 'free' });
    }
    const got = availableMemory({ read: () => null, free });
    const from = 'the 3.50 GB were read from what the system calls free (os.freemem), for this machine has no row MemAvailable in /proc/meminfo; that is commonly far less than the machine can give';
    expect(sourceWords(got)).toBe(from);
    // The rule is the same from either source: the same number refuses, fits and holds alike.
    expect(lanesThatFit({ asked: 1, processes: 2, availableGb: got.gb, pageGb: 5, source: got.source })).toEqual({ lanes: 0, fit: 0, words: `no page is opened: 3.50 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb), so 0 page(s) fit: not even one; ${from}` });
    const refused = gateFrom('free', [3.5]);
    await expect(refused.gate.enter('chunk a')).rejects.toThrow(new Error(`chunk a: no page is opened: 3.50 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb): not even one fits; ${from}`));
    const held = gateFrom('free', [7, 2.5, 7]);
    const first = await held.gate.enter('chunk a');
    const second = held.gate.enter('chunk b');
    expect(await stateOf(second)).toBe('waits');
    expect(held.said).toEqual(['chunk b waits: 1 page(s) are open and one more does not fit (2.50 GB free now, 2.00 GB by the reckoning of 5 GB a page, tools.film.trial.pageMemoryGb); it goes on when a page is closed; the 2.50 GB were read from what the system calls free (os.freemem), for this machine has no row MemAvailable in /proc/meminfo; that is commonly far less than the machine can give']);
    first();
    (await second)();
    expect(held.gate.open()).toBe(0);
    // A bare number names no source, and the words are then as they were.
    expect(sourceWords({ gb: 3.5 })).toBe('');
    expect(lanesThatFit({ asked: 1, processes: 2, availableGb: 3.5, pageGb: 5 }).words).toBe('no page is opened: 3.50 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb), so 0 page(s) fit: not even one');
    // On this machine the reading names one of the two.
    const here = availableMemory();
    expect(['MemAvailable', 'free']).toContain(here.source);
    expect(Number.isFinite(here.gb) && here.gb > 0).toBe(true);
  });
});

// The lead's ruling FC-23 of Dec 14, 2026, point 3 (the builder's P2): a long wait is seen, not silent.
describe('a lane that waits says so again each time the seconds have gone by', () => {
  /** A stand-in clock: `tick()` lets the seconds go by once for every row that runs; `running` counts the rows that run. */
  const clockOf = () => { const clock = { fns: new Set(), asked: [], stopped: 0 }; clock.every = (seconds, fn) => { clock.asked.push(seconds); clock.fns.add(fn); return () => { if (clock.fns.delete(fn)) clock.stopped += 1; }; }; clock.tick = () => { for (const fn of [...clock.fns]) fn(); }; return clock; };

  it('names who waits, how long by now and for how many open pages, refuses nothing, and is silent once the lane goes on', async () => {
    const clock = clockOf();
    const said = [];
    // At rest 7; with one page open 2.5; after its release 7 again.
    const reads = [7, 2.5, 7];
    let at = 0;
    const gate = pageGate({ pageGb: 5, available: () => reads[Math.min(at++, reads.length - 1)], say: (line) => said.push(line), waitRowSeconds: 600, waitRowAt: 'tools.film.trial.frameSeconds', every: clock.every });
    const first = await gate.enter('chunk a');
    // A lane that passes at once starts no clock.
    expect([clock.asked, clock.fns.size]).toEqual([[], 0]);
    const second = gate.enter('chunk b');
    expect(await stateOf(second)).toBe('waits');
    expect(clock.asked).toEqual([600]);
    expect(said).toEqual(['chunk b waits: 1 page(s) are open and one more does not fit (2.50 GB free now, 2.00 GB by the reckoning of 5 GB a page, tools.film.trial.pageMemoryGb); it goes on when a page is closed']);
    clock.tick();
    clock.tick();
    expect(said.slice(1)).toEqual([
      'chunk b still waits: 600 s by now, for 1 open page(s), until one of them is closed (a row every 600 s, tools.film.trial.frameSeconds; nothing is refused by it)',
      'chunk b still waits: 1200 s by now, for 1 open page(s), until one of them is closed (a row every 600 s, tools.film.trial.frameSeconds; nothing is refused by it)',
    ]);
    // The row refused nothing: the lane still waits, the first page is still open.
    expect(await stateOf(second)).toBe('waits');
    expect(gate.open()).toBe(1);
    first();
    const release = await second;
    expect(said.at(-1)).toBe('chunk b goes on: a page was closed and one fits now');
    // The clock of the lane is stopped: seconds that go by now say nothing.
    expect([clock.fns.size, clock.stopped]).toEqual([0, 1]);
    clock.tick();
    expect(said).toHaveLength(4);
    release();
    expect(gate.open()).toBe(0);
  });

  it('is stopped where the lane that waited is refused in the end, starts once for a lane woken twice, and no row is said where no seconds are handed in', async () => {
    const clock = clockOf();
    const said = [];
    // At rest 7; with one page open 2.5; after its release 4: not even one fits, and the lane that waited is refused.
    const reads = [7, 2.5, 4];
    let at = 0;
    const gate = pageGate({ pageGb: 5, available: () => reads[Math.min(at++, reads.length - 1)], say: (line) => said.push(line), waitRowSeconds: 30, every: clock.every });
    const first = await gate.enter('chunk a');
    const second = gate.enter('chunk b');
    expect(await stateOf(second)).toBe('waits');
    clock.tick();
    expect(said.at(-1)).toBe('chunk b still waits: 30 s by now, for 1 open page(s), until one of them is closed (a row every 30 s; nothing is refused by it)');
    first();
    await expect(second).rejects.toThrow('chunk b: no page is opened: 4.00 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb): not even one fits');
    expect([clock.asked, clock.fns.size, clock.stopped]).toEqual([[30], 0, 1]);
    // With no seconds handed in the gate is as it was: no clock is asked for.
    const quiet = clockOf();
    const rows = [];
    let n = 0;
    const plain = pageGate({ pageGb: 5, available: () => [7, 2.5, 7][Math.min(n++, 2)], say: (line) => rows.push(line), every: quiet.every });
    const one = await plain.enter('chunk a');
    const two = plain.enter('chunk b');
    expect(await stateOf(two)).toBe('waits');
    expect(quiet.asked).toEqual([]);
    one();
    (await two)();
    expect(rows).toHaveLength(2);
    // The seconds are a number above 0.
    for (const waitRowSeconds of [0, -1, '600', NaN]) expect(() => pageGate({ pageGb: 5, available: () => 8, waitRowSeconds, waitRowAt: 'tools.film.trial.frameSeconds' })).toThrow(/^the seconds between two rows of a lane that waits are a number above 0 \(tools\.film\.trial\.frameSeconds\)/);
  });

  // The lead's ruling FC-30 of Dec 14, 2026, point 5: the guard that starts the clock of a lane once (stop === null).
  it('starts the clock of a lane once and stops it once where the lane is woken twice with seconds handed in: woken, it still does not fit, waits on, and passes at the second waking', async () => {
    const clock = clockOf();
    const said = [];
    // At rest 12: a first and a second page fit. A third does not (12 less two pages is 2). When the first is closed
    // the machine shows 3 free: the third is woken, still does not fit, and waits on. When the second is closed: 7.
    const reads = [12, 12, 2, 3, 7];
    let at = 0;
    const gate = pageGate({ pageGb: 5, available: () => reads[Math.min(at++, reads.length - 1)], say: (line) => said.push(line), waitRowSeconds: 30, waitRowAt: 'tools.film.trial.frameSeconds', every: clock.every });
    const first = await gate.enter('chunk a');
    const second = await gate.enter('chunk b');
    const third = gate.enter('chunk c');
    expect(await stateOf(third)).toBe('waits');
    expect([gate.open(), at]).toEqual([2, 3]);
    expect([clock.asked, clock.fns.size, clock.stopped]).toEqual([[30], 1, 0]);
    clock.tick();
    // Woken once: the first page is closed, the memory is read again, and one more page still does not fit.
    first();
    expect(await stateOf(third)).toBe('waits');
    expect([gate.open(), at]).toEqual([1, 4]);
    // The clock was not asked for a second time, and the one that runs is the one that ran: its count goes on.
    expect([clock.asked, clock.fns.size, clock.stopped]).toEqual([[30], 1, 0]);
    clock.tick();
    expect(said).toEqual([
      'chunk c waits: 2 page(s) are open and one more does not fit (2.00 GB free now, 2.00 GB by the reckoning of 5 GB a page, tools.film.trial.pageMemoryGb); it goes on when a page is closed',
      'chunk c still waits: 30 s by now, for 2 open page(s), until one of them is closed (a row every 30 s, tools.film.trial.frameSeconds; nothing is refused by it)',
      'chunk c still waits: 60 s by now, for 1 open page(s), until one of them is closed (a row every 30 s, tools.film.trial.frameSeconds; nothing is refused by it)',
    ]);
    // Woken twice: the second page is closed and the lane passes. Its one clock is stopped, once, and none is left running.
    second();
    const release = await third;
    expect([gate.open(), at]).toEqual([1, 5]);
    expect([clock.asked, clock.fns.size, clock.stopped]).toEqual([[30], 0, 1]);
    clock.tick();
    expect(said).toHaveLength(4);
    expect(said.at(-1)).toBe('chunk c goes on: a page was closed and one fits now');
    release();
    expect(gate.open()).toBe(0);
  });
});

// The lead's ruling FC-30 of Dec 14, 2026, point 6: the gate's real clock turns seconds by times 1000.
describe('the real clock of a lane that waits, under timers made by the test tool', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('says no row one thousandth of a second before the seconds handed in have gone by, says one at that time and one each time they go by again, and is stopped when the lane goes on', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    const said = [];
    const reads = [7, 2.5, 7];
    let at = 0;
    // No clock handed in: the gate's own.
    const gate = pageGate({ pageGb: 5, available: () => reads[Math.min(at++, reads.length - 1)], say: (line) => said.push(line), waitRowSeconds: 7, waitRowAt: 'tools.film.trial.frameSeconds' });
    const first = await gate.enter('chunk a');
    const second = gate.enter('chunk b');
    expect(await stateOf(second)).toBe('waits');
    expect(vi.getTimerCount()).toBe(1);
    const still = () => said.filter((line) => / still waits: /.test(line));
    vi.advanceTimersByTime(6999);
    expect(still()).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(still()).toEqual(['chunk b still waits: 7 s by now, for 1 open page(s), until one of them is closed (a row every 7 s, tools.film.trial.frameSeconds; nothing is refused by it)']);
    vi.advanceTimersByTime(6999);
    expect(still()).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(still()).toHaveLength(2);
    expect(still()[1]).toMatch(/^chunk b still waits: 14 s by now, /);
    first();
    const release = await second;
    // The lane went on: its clock is stopped, and seconds that go by say nothing.
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(70000);
    expect(still()).toHaveLength(2);
    release();
  });
});
