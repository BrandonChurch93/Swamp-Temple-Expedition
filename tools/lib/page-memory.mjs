// The memory a page of the world holds while it draws, and what fits of it on this machine (the lead's ruling FC-15 of
// Dec 14, 2026, point 4: "Row 31: yes, in the trial path only, with stand-in tests"). Read by the trial of the film's
// drawer alone (tools/film-trial.mjs); npm run film and npm run render:local do not come here.
//
// WHY: one page of the world held 4.36 to 4.72 GB while it drew in software on the cloud machine (MEASURED there, Dec
// 14, 2026; UNKNOWN on the rendering machine). A second page that does not fit ends both. So:
// - the lanes of a run are the least of the flag, of work.renderProcessesPerMachine and of what fits (lanesThatFit);
// - before a page is opened the drawer passes a gate (pageGate): where not even one page fits the run refuses in words,
//   and where a second does not fit beside the pages that are open, the lane waits until one of them is closed.
// The number a page holds is the config's (`tools.film.trial.pageMemoryGb`), never a number of this file.
//
// WHAT THE GATE READS: the memory the machine says it can give (availableMemoryGb), at the moment a page is asked for.
// A page just opened does not hold its memory yet, so the gate also reckons: what was free when no page of this run was
// open, less the config's number for every page open now. A page is opened only where the lesser of the two holds one.
import { readFileSync } from 'node:fs';
import { freemem } from 'node:os';

/** Where the config holds the memory of one page, in GB. */
export const PAGE_MEMORY_AT = 'tools.film.trial.pageMemoryGb';

const isCount = (value) => Number.isInteger(value) && value >= 1;
const gb = (value) => (typeof value === 'number' && Number.isFinite(value) ? value.toFixed(2) : 'no number of');

/** The memory one page of the world holds while it draws, in GB, as the config names it. Throws where it names none. */
export function pageMemoryGb(config) {
  const value = config?.tools?.film?.trial?.pageMemoryGb;
  if (typeof value !== 'number' || !Number.isFinite(value) || !(value > 0)) throw new Error(`${PAGE_MEMORY_AT} holds no number above 0: the memory one page of the world holds while it draws, in GB, is read there and nowhere else`);
  return value;
}

/**
 * The memory this machine can give now, in GB of 1024 MB: the row MemAvailable of /proc/meminfo where the machine has
 * one, else what the system calls free. `read()` and `free()` are for tests.
 */
export function availableMemoryGb({ read = () => readFileSync('/proc/meminfo', 'utf8'), free = freemem } = {}) {
  let text = null;
  try { text = read(); } catch { text = null; }
  const row = typeof text === 'string' ? /^MemAvailable:\s+(\d+)\s*kB\s*$/m.exec(text) : null;
  if (row) return Number(row[1]) / (1024 * 1024);
  const bytes = free();
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) throw new Error('the free memory of this machine could not be read');
  return bytes / (1024 ** 3);
}

/** How many pages fit in `availableGb` at `pageGb` each: a whole number, 0 where not even one. */
export function pagesThatFit({ availableGb, pageGb }) {
  if (typeof pageGb !== 'number' || !Number.isFinite(pageGb) || !(pageGb > 0)) throw new Error(`the memory of one page is a number above 0 (${PAGE_MEMORY_AT})`);
  if (typeof availableGb !== 'number' || !Number.isFinite(availableGb)) throw new Error('the free memory of this machine could not be read: no page is opened');
  return Math.max(0, Math.floor(availableGb / pageGb));
}

/**
 * The lanes of a run: the least of the flag (`asked`, where one was given), of the config's count (`processes`,
 * work.renderProcessesPerMachine) and of the pages that fit. Returns { lanes, fit, words }; `lanes` is 0 where not
 * even one page fits, and `words` then says so: the caller refuses.
 */
export function lanesThatFit({ asked, processes, availableGb, pageGb }) {
  if (!isCount(processes)) throw new Error('the count of render processes on one machine is a whole number above 0 (work.renderProcessesPerMachine)');
  if (asked !== undefined && !isCount(asked)) throw new Error(`the lanes asked for are a whole number, 1 or more; ${JSON.stringify(asked)} was given`);
  const fit = pagesThatFit({ availableGb, pageGb });
  const wanted = Math.min(asked ?? processes, processes);
  const lanes = Math.min(wanted, fit);
  const read = `${gb(availableGb)} GB of memory are free and one page of the world holds ${pageGb} GB (${PAGE_MEMORY_AT}), so ${fit} page(s) fit`;
  const words = lanes === 0
    ? `no page is opened: ${read}: not even one`
    : `the lanes of this run are ${lanes}: the least of ${asked !== undefined ? `the flag (${asked}), ` : ''}work.renderProcessesPerMachine (${processes}) and what fits (${read})`;
  return { lanes, fit, words };
}

/**
 * The gate before a page is opened. `available()` gives the free memory in GB at the moment it is asked; `say(line)`
 * takes the rows of words. `enter(who)` resolves to `release`, to be called once the page is closed (a second call
 * does nothing); it rejects in words where not even one page fits while none is open; it waits, saying so once, where
 * pages are open and one more does not fit, until one of them is released, and asks again. Lanes pass in the order they came.
 */
export function pageGate({ pageGb, available, say = () => {} }) {
  if (typeof pageGb !== 'number' || !Number.isFinite(pageGb) || !(pageGb > 0)) throw new Error(`the memory of one page is a number above 0 (${PAGE_MEMORY_AT})`);
  if (typeof available !== 'function') throw new Error('the gate is handed the reader of the free memory (available)');
  let open = 0; let atRest = null; let waiters = []; let line = Promise.resolve();
  const release = () => { open -= 1; const woken = waiters; waiters = []; for (const wake of woken) wake(); };
  const pass = async (who) => {
    let said = false;
    for (;;) {
      const now = available();
      if (typeof now !== 'number' || !Number.isFinite(now)) throw new Error(`${who}: no page is opened: the free memory of this machine could not be read`);
      if (open === 0) {
        atRest = now;
        if (now < pageGb) throw new Error(`${who}: no page is opened: ${gb(now)} GB of memory are free and one page of the world holds ${pageGb} GB (${PAGE_MEMORY_AT}): not even one fits`);
        break;
      }
      const reckoned = Math.min(now, atRest - open * pageGb);
      if (reckoned >= pageGb) break;
      if (!said) { said = true; say(`${who} waits: ${open} page(s) are open and one more does not fit (${gb(now)} GB free now, ${gb(atRest - open * pageGb)} GB by the reckoning of ${pageGb} GB a page, ${PAGE_MEMORY_AT}); it goes on when a page is closed`); }
      await new Promise((wake) => { waiters.push(wake); });
    }
    open += 1;
    if (said) say(`${who} goes on: a page was closed and one fits now`);
    let done = false;
    return () => { if (!done) { done = true; release(); } };
  };
  return {
    enter(who = 'a lane') { const mine = line.then(() => pass(who)); line = mine.catch(() => {}); return mine; },
    open: () => open,
  };
}
