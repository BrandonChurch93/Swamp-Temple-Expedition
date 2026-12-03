// Every id of the walk's table is the config's or the world files' own, and every row they ask for is there.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { readWalkSources } from './sources-node.ts';
import { allActs, allBeats, allMechanisms, allMessages, allSetBacks, allStates, buildWalkTable, handsOf } from './table.ts';
import type { BigCreature, MessageItem, WalkSources } from './sources.ts';
import type { MessageKind, WalkTable } from './types.ts';
import { SLOW_TEST_MS } from './testworld.ts';

// The hook of this file does not fail by the machine's time alone (./testworld.ts): it reads the sources and builds the table.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const ROOT = resolve(__dirname, '..', '..');
let src: WalkSources;
let table: WalkTable;

beforeAll(() => {
  src = readWalkSources(ROOT);
  table = buildWalkTable(src);
});

const big = (id: string): BigCreature | undefined => {
  const c = src.config.creatures[id];
  return c && !Array.isArray(c) && typeof c !== 'string' ? c : undefined;
};
/** True where a list of areas in words ("1, 2, 2a, 9", "all", "6 (and one now and then in 5)") names the area. */
const names = (list: string, area: string) => list === 'all' || new RegExp(`(^|[^0-9a-z])${area}([^0-9a-z]|$)`).test(list);

describe('the ids of the state table', () => {
  it('every area and unit is the one of world/layout.json, world/inventory.json and units, in route order', () => {
    expect(table.areas.map((a) => a.area)).toEqual(src.layout.areas.map((a) => a.id));
    expect(table.areas.map((a) => a.unit)).toEqual(src.layout.areas.map((a) => a.unit));
    expect(table.areas.map((a) => a.area)).toEqual(src.inventory.areas.map((a) => a.id));
    for (const a of table.areas) {
      expect(src.config.units[a.unit].area).toBe(a.area);
      expect(a.states.length).toBeGreaterThan(0);
      for (const s of a.states) {
        expect(s.id.startsWith(`${a.unit}.`)).toBe(true);
        if (s.room !== undefined) expect(Object.keys(src.config.units)).toContain(s.room);
      }
    }
  });

  it('every act joins two states of the table and names only tools and creatures of the config', () => {
    const states = new Set(allStates(table).map((s) => s.id));
    const tools = new Set(table.tools.map((t) => t.id));
    const ids = new Set<string>();
    for (const r of allActs(table)) {
      expect(ids.has(r.id), r.id).toBe(false);
      ids.add(r.id);
      expect(states.has(r.from) && states.has(r.to), r.id).toBe(true);
      if (r.toWhenDown !== undefined) expect(states.has(r.toWhenDown), r.id).toBe(true);
      const asked = [...(r.needs?.withWalker ?? []), ...(r.needs?.inHand ?? []), ...(r.needs?.riding ?? []), ...(r.holdsWords ?? [])];
      for (const t of [...asked, ...(r.gives ? [r.gives] : []), ...(r.uses ? [r.uses] : [])]) expect(tools.has(t), `${r.id}: ${t}`).toBe(true);
      if (r.hits !== undefined) expect(table.numbers.hitsToFall[r.hits], r.id).toBeDefined();
    }
    expect(states.has(table.first) && states.has(table.last)).toBe(true);
  });

  it('every mechanism is one of world/inventory.json, and every one there has its rows', () => {
    const rows = allMechanisms(table);
    const acts = new Set(allActs(table).map((r) => r.id));
    const causeAreas = new Set(allSetBacks(table).map((s) => s.area));
    for (const row of rows) {
      const m = src.inventory.mechanisms.find((x) => x.name === row.id);
      expect(m, row.id).toBeDefined();
      for (const a of row.setOffBy) expect(acts.has(a), `${row.id}: ${a}`).toBe(true);
      expect(row.setOffBy.length + (row.hands?.length ?? 0), row.id).toBeGreaterThan(0);
      // The inventory lists the mechanism's areas. A row outside them is a set-back of danger.causes: there the config holds.
      if (!m!.areas.includes('all') && !m!.areas.includes(row.area)) {
        expect(row.setOffBy.every((a) => allActs(table).find((r) => r.id === a)!.by === 'danger'), `${row.id} in area ${row.area}`).toBe(true);
        expect(causeAreas.has(row.area), `${row.id} in area ${row.area}`).toBe(true);
      }
    }
    for (const m of src.inventory.mechanisms) {
      const mine = rows.filter((r) => r.id === m.name);
      expect(mine.length, m.name).toBeGreaterThan(0);
      for (const a of m.areas) if (a !== 'all') expect(mine.some((r) => r.area === a), `${m.name} in area ${a}`).toBe(true);
    }
  });

  it('every set-back is an obstacle of world/layout.json with its cause in danger.causes, and puts the walker at that obstacle\'s point', () => {
    const rows = allSetBacks(table);
    const states = new Map(allStates(table).map((s) => [s.id, s]));
    for (const area of src.layout.areas) {
      // An obstacle may have more rows than one, for states that differ only in what is already done: each is that obstacle.
      expect([...new Set(rows.filter((r) => r.area === area.id).map((r) => r.id))]).toEqual(area.obstacles.map((o) => o.name));
    }
    expect([...new Set(rows.map((r) => r.cause))].sort((a, b) => a - b)).toEqual(src.config.danger.causes.map((_, i) => i));
    for (const row of rows) expect(new Set(rows.filter((r) => r.id === row.id).map((r) => r.cause)).size, row.id).toBe(1);
    for (const row of rows) {
      const area = src.layout.areas.find((a) => a.id === row.area)!;
      const o = area.obstacles.find((x) => x.name === row.id)!;
      const cause = src.config.danger.causes[row.cause];
      expect(row.what).toBe(cause.what);
      expect(row.cue).toBe(cause.cue);
      expect(cause.unit === area.unit || big(cause.unit)?.area === area.id, row.id).toBe(true);
      expect(row.point).toEqual(o.start_point);
      expect(row.pointUnit).toBe(o.start_unit);
      const to = states.get(row.to)!;
      expect(to.room ?? to.unit, row.id).toBe(o.start_unit);
    }
  });

  it('every pick-up message is a line of messages, word for word, and every line there has its row', () => {
    const rows = allMessages(table);
    const m = src.config.messages;
    const kinds: MessageKind[] = ['take', 'dropped', 'leftBehind'];
    const wanted: string[] = [];
    for (const item of [...m.items, ...m.neededLater] as MessageItem[]) {
      for (const kind of kinds) if (item[kind] !== undefined) wanted.push(`${item.thing}.${kind}`);
    }
    expect(rows.map((r) => r.id).sort()).toEqual(wanted.sort());
    for (const row of rows) {
      const item = [...m.items, ...m.neededLater].find((i) => i.thing === row.thing) as MessageItem;
      expect(row.words).toBe(item[row.kind]);
      expect(row.shows.length > 0 && row.clears.length > 0, row.id).toBe(true);
    }
  });

  it('every tool is a thing of messages and of hands.items', () => {
    const m = src.config.messages;
    expect(table.tools.map((t) => t.id)).toEqual([...m.items, ...m.neededLater].map((i) => i.thing));
    const states = new Map(allStates(table).map((s) => [s.id, s]));
    for (const t of table.tools) {
      const hand = src.config.hands.items[t.id];
      expect(hand, t.id).toBeDefined();
      expect(t.name).toBe(hand.name);
      expect(t.mustCarry).toBe(hand.mustCarry);
      expect(t.mustCarry).toBe(m.items.some((i) => i.thing === t.id));
      expect(states.get(t.foundIn)?.area, t.id).toBe(t.foundArea);
      expect(allActs(table).some((r) => r.gives === t.id && r.from === t.foundIn), t.id).toBe(true);
    }
  });

  it('every creature beat is a line of creatures, word for word, in an area the creature lives in, and every line there has its beat', () => {
    const rows = allBeats(table);
    const stateRows = new Map(allStates(table).map((s) => [s.id, s]));
    const states = new Set(stateRows.keys());
    const acts = new Set(allActs(table).map((r) => r.id));
    // A beat is in the area of its row, or in that of the room its state stands in.
    const areaOf = (row: (typeof rows)[number]) => {
      const room = 'state' in row.on ? stateRows.get(row.on.state)?.room : undefined;
      return room === undefined ? row.area : src.config.units[room].area;
    };
    for (const row of rows) {
      const lives = (list: string) => names(list, row.area) || names(list, areaOf(row));
      if (row.part !== undefined) expect(row.words).toContain(row.part);
      expect('act' in row.on ? acts.has(row.on.act) : states.has(row.on.state), `${row.creature} in area ${row.area}`).toBe(true);
      const c = big(row.creature);
      if (c) {
        expect(row.words).toBe(c.does[row.does]);
        expect(lives(c.area), `${row.creature} in area ${row.area}`).toBe(true);
      } else {
        const small = src.config.creatures.small.find((s) => s.name === row.creature);
        expect(small, row.creature).toBeDefined();
        expect(row.does).toBe(-1);
        expect(row.words).toBe(small!.does);
        expect(lives(small!.area), `${row.creature} in area ${row.area}`).toBe(true);
      }
    }
    for (const [id, c] of Object.entries(src.config.creatures)) {
      const b = big(id);
      if (!b) continue;
      expect(c).toBe(b);
      expect(rows.filter((r) => r.creature === id).map((r) => r.does).sort()).toEqual(b.does.map((_, i) => i));
    }
    for (const s of src.config.creatures.small) {
      expect(rows.some((r) => r.creature === s.name), s.name).toBe(true);
      // Every area the creature's own list names has a beat of it, where the list names areas one by one.
      for (const area of src.layout.areas) {
        if (s.area !== 'all' && names(s.area, area.id)) expect(rows.some((r) => r.creature === s.name && (r.area === area.id || areaOf(r) === area.id)), `${s.name} in area ${area.id}`).toBe(true);
      }
    }
  });

  it('the walker\'s hands are counted from hands.items, and a thing for both hands asks for two', () => {
    const single = new Set(Object.values(src.config.hands.items).map((i) => i.hand).filter((h) => h !== 'both' && h !== 'either'));
    expect(table.numbers.hands).toBe(single.size);
    expect(handsOf(src)).toBe(single.size);
    for (const t of table.tools) expect(t.hands, t.id).toBe(src.config.hands.items[t.id].hand === 'both' ? single.size : 1);
    // Broken: the config names one single hand and still gives a thing to both.
    const one = structuredClone(src);
    const kept = [...single][0];
    for (const item of Object.values(one.config.hands.items)) if (item.hand !== 'both' && item.hand !== 'either') item.hand = kept;
    expect(() => handsOf(one)).toThrow();
    expect(() => buildWalkTable(one)).toThrow();
  });

  it('the logs and the rings are the layout\'s own lists, one row a log and one a ring', () => {
    const moving = (area: string, word: string) => src.layout.areas.find((a) => a.unit === area)!.solids.filter((s) => s.moves && s.name.startsWith(word));
    const acts = allActs(table);
    const logs = moving('logrun', 'Spiked log');
    expect(acts.filter((r) => r.area === table.areas.find((a) => a.unit === 'logrun')!.area && r.verb === 'cut').length).toBe(logs.length);
    const rings = moving('flooded', 'Ring');
    const pulls = acts.filter((r) => r.turn === 'right');
    expect(pulls.length).toBe(rings.length);
    const mechanism = allMechanisms(table).find((m) => m.setOffBy.includes(pulls[0].id))!;
    for (const ring of rings) expect(mechanism.changes).toContain(`"${ring.name}"`);
    // One log more in the layout: one cut more in the table.
    const more = structuredClone(src);
    const area = more.layout.areas.find((a) => a.unit === 'logrun')!;
    area.solids.push({ ...logs[0], name: `${logs[0].name}, once more` });
    expect(allActs(buildWalkTable(more)).filter((r) => r.area === area.id && r.verb === 'cut').length).toBe(logs.length + 1);
  });

  it('the numbers of the table are the config\'s', () => {
    const m = src.config.messages;
    expect(table.numbers.dropSeconds).toBe(m.dropSeconds);
    expect(table.numbers.dropFarM).toBe(m.dropFarM);
    expect(table.numbers.returnSeconds).toBe(m.returnSeconds);
    expect(table.numbers.readDistanceM).toBe(m.readDistanceM);
    expect(table.numbers.flashSeconds).toBe(src.config.danger.flashSeconds);
    expect(table.numbers.returnCue).toBe(src.config.danger.returnCue);
    expect(table.wayForward).toBe(m.wayForward);
  });
});

describe('the files of the walk', () => {
  const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
  const mine = files(__dirname);

  it('load with no drawing: none reads three.js, the page or the browser', () => {
    for (const f of mine.filter((x) => /\.(ts|mjs)$/.test(x) && !x.endsWith('.test.ts'))) {
      const text = readFileSync(f, 'utf8');
      const imports = [...text.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].map((x) => x[1]);
      for (const i of imports) expect(/^three($|\/)/.test(i) || /\/(scene|render|page|ui)\//.test(i), `${f}: ${i}`).toBe(false);
      expect(/\b(document|window|navigator)\./.test(text), f).toBe(false);
    }
  });

  /** The names of the hooks a test file may set, and the line that keeps them from failing by time alone. */
  const HOOKS = /\b(beforeAll|beforeEach|afterAll|afterEach)\s*\(/;
  const NO_LIMIT = /vi\.setConfig\(\{[^}]*\bhookTimeout:\s*SLOW_TEST_MS\b[^}]*\}\)/;
  const hookNoLimit = (text: string) => HOOKS.test(text) && !NO_LIMIT.test(text);

  it('no hook of a test of the walk stands under the runner\'s own limit of time', () => {
    const tests = mine.filter((x) => x.endsWith('.test.ts'));
    expect(tests.length).toBeGreaterThan(0);
    for (const f of tests) expect(hookNoLimit(readFileSync(f, 'utf8')), f).toBe(false);
    // A broken copy: a file with a hook and no limit of its own is found, and one with the limit is not.
    const hook = ['before', 'All(() => {});'].join('');
    expect(hookNoLimit(hook)).toBe(true);
    expect(hookNoLimit(`vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });\n${hook}`)).toBe(false);
    expect(hookNoLimit(`vi.setConfig({ testTimeout: SLOW_TEST_MS });\n${hook}`)).toBe(true);
  });

  it('keep to the build\'s words for the one who walks and for the work', () => {
    // The three words the build never uses, spelt in two halves so that this file keeps the rule too.
    const never = [['ga', 'me'], ['le', 'vel'], ['pla', 'yer']].map((h) => new RegExp(h.join(''), 'i'));
    for (const f of mine) {
      const text = `${f.slice(__dirname.length)}\n${readFileSync(f, 'utf8')}`;
      for (const word of never) expect(word.test(text), `${f}: ${word}`).toBe(false);
    }
  });
});
