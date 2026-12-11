// The tells of the page's line (src/core/hint-line.ts, tellLine; src/core/hints.json, tells; the deputy's note
// n3837 of Dec 10, 2026, 7:19 PM MT). A tell is a sentence on something the world has done for the walker. The
// first: once the logs of the log run have set him back as often as units.logrun.build.mercySetBacks says, they
// hang still, and the line says so at once, while he stands before them. The log run is played here as the site
// plays it, with no drawing and no page; the proof fails on broken copies of the tell. The sentence is a stand-in.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HINTS, HintWatch, hintLine, tellLine, type Hints, type TellRow } from '../../src/core/hint-line.ts';
import { mercySetBacks, UNIT, type LogRunSlot } from '../../src/scenes/logrun/system.ts';
import { INPUT_LIST_FORMAT, type InputList } from '../../src/walk/inputs.ts';
import { logRunOf } from '../../src/walk/logline.ts';
import { playList, type Played } from '../../src/walk/play.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { allStates, buildWalkTable } from '../../src/walk/table.ts';

const ROOT = resolve(__dirname, '..', '..');
const base = readWalkSources(ROOT);
const table = buildWalkTable(base);
const hz = base.config.clock.tickHz;
/** The fewest systems that play the log run as the whole site does (src/scenes/logrun/mercy.test.ts). */
const world = makeWorld(base, gatherSystems().filter((s) => ['gate', UNIT].includes(s.name)));
const run = logRunOf(base);
const far = run.line[run.line.length - 1][1];
/** A plain walk down the middle of the corridor from the sill, as W alone makes it: as many tries as are given. */
const tries = (count: number): Played =>
  playList(world, { format: INPUT_LIST_FORMAT, what: 'tries at the logs', preset: run.preset, steps: Array.from({ length: count }, () => ({ do: 'walk to', p: [run.row.point[0], far] })) } as unknown as InputList);
const slotOf = (played: Played): LogRunSlot => (played.state.slots as unknown as Record<string, LogRunSlot>)[UNIT];
const backsOf = (played: Played): number => played.events.filter((e) => e.kind === 'setBack').length;

const LOGS = HINTS.tells!.find((t) => t.tell === 'logs hang still')!;
const WORDS = 'The logs hang still now. Walk through.';
/** A state as the world has it, as far as the line reads it: the table's part of the walker, and the log run's slot. */
const stateOf = (at: string, slot: unknown): unknown => ({ walker: { table: { at, tools: {} } }, slots: { [UNIT]: slot } });
const withTell = (change: (tell: TellRow) => TellRow): Hints => ({ ...HINTS, tells: HINTS.tells!.map((t) => (t === LOGS ? change({ ...t }) : t)) });

describe('the tell of the logs that hang still', () => {
  it('is the sentence that was ordered, a stand-in, and waits on the count the config names', () => {
    expect(LOGS.words).toBe(WORDS);
    expect(LOGS.standIn).toBe(true);
    expect(LOGS.when).toMatchObject({ slot: UNIT, count: 'backs' });
    // The number in the tell repeats the config's, and the place it names holds that number.
    expect(LOGS.when!.atLeast).toBe(mercySetBacks(base));
    const [file, path] = LOGS.when!.atLeastFrom.split(' ');
    expect(file).toBe('config/showcase.json');
    expect(path.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], base.config)).toBe(LOGS.when!.atLeast);
    expect(new Set(HINTS.tells!.map((t) => t.tell)).size).toBe(HINTS.tells!.length);
  });

  it('names the states of the log run before the logs are passed, and no other', () => {
    const ofUnit = allStates(table).filter((s) => s.unit === UNIT).map((s) => s.id);
    expect(ofUnit).toContain(run.past);
    expect([...LOGS.states].sort()).toEqual(ofUnit.filter((id) => id !== run.past).sort());
    expect(LOGS.states).toContain(run.row.to);
    expect(LOGS.states).toContain(run.beside);
  });

  it('shows at once after the second set-back of a walk down the middle, not after the first, and not before any', () => {
    const none = tries(0);
    expect(backsOf(none)).toBe(0);
    expect('backs' in slotOf(none)).toBe(false);
    expect(tellLine(HINTS, none.state)).toBe(null);

    const once = tries(1);
    expect(backsOf(once)).toBe(1);
    expect(slotOf(once).backs).toBe(1);
    expect(LOGS.states).toContain(once.state.walker.table.at);
    expect(tellLine(HINTS, once.state)).toBe(null);

    const twice = tries(2);
    expect(backsOf(twice)).toBe(2);
    expect(slotOf(twice).backs).toBe(mercySetBacks(base));
    expect(twice.state.walker.table.at).toBe(run.row.to);
    expect(tellLine(HINTS, twice.state)).toBe(WORDS);
    // The line as the page asks for it: at the first tick it is asked, with no seconds waited.
    expect(new HintWatch().shown(twice.state, twice.state.tick, hz)).toBe(WORDS);
    // Reading it changes nothing of the state.
    const before = JSON.stringify(twice.state);
    tellLine(HINTS, twice.state);
    new HintWatch().shown(twice.state, twice.state.tick, hz);
    expect(JSON.stringify(twice.state)).toBe(before);
  });

  it('is gone once he is through the logs, though the count still stands', () => {
    const through = tries(3);
    expect(backsOf(through)).toBe(2);
    expect(through.state.walker.table.at).toBe(run.past);
    expect(slotOf(through).backs).toBe(2);
    expect(tellLine(HINTS, through.state)).toBe(null);
  });

  it('holds in each of its states at the count and over it, and in no state below it, without it, or off the log run', () => {
    const n = LOGS.when!.atLeast;
    for (const at of LOGS.states) {
      expect(tellLine(HINTS, stateOf(at, { at, down: [], dead: false, backs: n })), at).toBe(WORDS);
      expect(tellLine(HINTS, stateOf(at, { at, down: [], dead: false, backs: n + 3 })), at).toBe(WORDS);
      expect(tellLine(HINTS, stateOf(at, { at, down: [], dead: false, backs: n - 1 })), at).toBe(null);
      expect(tellLine(HINTS, stateOf(at, { at, down: [], dead: false })), at).toBe(null);
      expect(tellLine(HINTS, stateOf(at, { at, down: [], dead: false, backs: String(n) })), at).toBe(null);
      expect(tellLine(HINTS, stateOf(at, undefined)), at).toBe(null);
      expect(tellLine(HINTS, { walker: { table: { at, tools: {} } } }), at).toBe(null);
    }
    // Off its states it is not said, whatever the count (another tell may have a state of its own there).
    for (const s of allStates(table)) if (!LOGS.states.includes(s.id)) expect(tellLine(HINTS, stateOf(s.id, { at: s.id, down: [], dead: false, backs: n })), s.id).not.toBe(WORDS);
    const alone: Hints = { ...HINTS, tells: [LOGS] };
    for (const s of allStates(table)) if (!LOGS.states.includes(s.id)) expect(tellLine(alone, stateOf(s.id, { at: s.id, down: [], dead: false, backs: n })), s.id).toBe(null);
    expect(tellLine(HINTS, {})).toBe(null);
    expect(tellLine(HINTS, null)).toBe(null);
    expect(tellLine({ afterSeconds: HINTS.afterSeconds, rows: HINTS.rows }, stateOf(run.row.to, { backs: n }))).toBe(null);
  });

  it('stands before the sentence of an owed act, and leaves the rule of the owed acts as it was', () => {
    const twice = tries(2);
    const at = twice.state.walker.table.at;
    const long = twice.state.tick + HINTS.afterSeconds * hz * 2;
    // Without the count: after the seconds the line gives the state's owed act, as before.
    const calm = { ...twice.state, slots: { ...twice.state.slots, [UNIT]: { ...slotOf(twice), backs: 1 } } };
    const watch = new HintWatch();
    expect(watch.shown(calm, twice.state.tick, hz)).toBe(null);
    const owed = watch.shown(calm, long, hz);
    expect(owed).not.toBe(null);
    expect(HINTS.rows.filter((r) => r.states.includes(at)).map((r) => r.words)).toContain(owed);
    // With the count: the tell, at once and after the seconds; `after` still gives the owed act.
    const told = new HintWatch();
    expect(told.shown(twice.state, twice.state.tick, hz)).toBe(WORDS);
    expect(told.shown(twice.state, long, hz)).toBe(WORDS);
    expect(told.after(twice.state, long, hz)).toBe(owed);
    // The rule of the rows knows no tell: no row holds the sentence.
    expect(HINTS.rows.some((r) => r.words === WORDS)).toBe(false);
    expect(hintLine(HINTS, at, [], 0)).toBe(null);
  });

  it('fails on broken copies of the tell', () => {
    const twice = tries(2);
    // The count set further off than the config's: after the two set-backs it says nothing.
    expect(tellLine(withTell((t) => ({ ...t, when: { ...t.when!, atLeast: t.when!.atLeast + 1 } })), twice.state)).toBe(null);
    // The count set nearer: it speaks after one set-back, before the logs have given way.
    expect(tellLine(withTell((t) => ({ ...t, when: { ...t.when!, atLeast: 1 } })), tries(1).state)).toBe(WORDS);
    // The state he is put back to left out: nothing where he stands.
    expect(tellLine(withTell((t) => ({ ...t, states: t.states.filter((s) => s !== run.row.to) })), twice.state)).toBe(null);
    // Another slot, another count: nothing.
    expect(tellLine(withTell((t) => ({ ...t, when: { ...t.when!, slot: 'gate' } })), twice.state)).toBe(null);
    expect(tellLine(withTell((t) => ({ ...t, when: { ...t.when!, count: 'tries' } })), twice.state)).toBe(null);
    // The state past the logs named too: it would still speak to a walker who is through.
    expect(tellLine(withTell((t) => ({ ...t, states: [...t.states, run.past] })), tries(3).state)).toBe(WORDS);
  });
});
