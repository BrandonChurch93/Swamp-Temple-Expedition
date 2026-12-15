// Tests of the memory a page of the world holds and of the gate before a page is opened (tools/lib/page-memory.mjs):
// the lead's ruling FC-15 of Dec 14, 2026, point 4 ("Row 31: yes, in the trial path only, with stand-in tests").
// Nothing is drawn, no browser is started, no picture is opened and no memory is filled: the free memory of the
// machine is a stand-in, a number handed in by the case.
import { describe, expect, it } from 'vitest';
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
