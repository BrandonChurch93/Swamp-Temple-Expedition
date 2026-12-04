// HANDING-IN.md is written by hand for the builders of the other folders. This holds it to the code: it is
// short, each line of contract.ts it cites holds the name it cites, and the states it lists as needing a place
// are those the table walks into by a place, no more and no fewer.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { readWalkSources } from './sources-node.ts';
import { makeWorld } from './state.ts';
import { HAND_VERBS, startWalk, step } from './step.ts';
import { buildWalkTable } from './table.ts';

const ROOT = resolve(__dirname, '..', '..');
const text = readFileSync(resolve(__dirname, 'HANDING-IN.md'), 'utf8');
const contract = readFileSync(resolve(__dirname, 'contract.ts'), 'utf8').split('\n');
const table = buildWalkTable(readWalkSources(ROOT));

/** The most lines the text may have: the lead's number for it, in words in the note that asked for it. */
const MOST_LINES = 60;

/** The section of the lead's rulings on who reports an act (Dec 3, 2026, 2:43 and 2:49 AM MT): it stands as it was ruled, beside the lines counted. */
const ruling = ((): string => {
  const from = text.indexOf('## Who reports an act');
  const to = text.indexOf('## What a system may call');
  return from > 0 && to > from ? text.slice(from, to) : '';
})();

describe('HANDING-IN.md', () => {
  it('is short', () => {
    expect(text.replace(ruling, '').trimEnd().split('\n').length).toBeLessThanOrEqual(MOST_LINES);
  });

  it('holds the ruling on who reports an act, and every act it names is one the table takes', () => {
    expect(ruling.length).toBeGreaterThan(0);
    // Every verb the table takes: of its rows, of its free rows and of the hands.
    const verbs = new Set([...table.areas.flatMap((a) => a.acts.map((r) => r.verb)), ...table.free.map((f) => f.verb), ...table.handRows.map((h) => h.verb), ...HAND_VERBS]);
    const things = new Set([...table.areas.flatMap((a) => a.acts.map((r) => r.thing)), ...table.free.map((f) => f.thing)]);
    // What the ruling names in code marks, less its paths, the fields of a tick, the two words for a row's parts
    // and the name of the branch: a verb, or a verb and its thing.
    const others = ['verb', 'thing', 'main'];
    const named = [...ruling.matchAll(/`([^`]+)`/g)].map((m) => m[1]).filter((name) => !/[/.]/.test(name) && !others.includes(name));
    expect(named.length).toBeGreaterThanOrEqual(10);
    for (const name of named) {
      const verb = [...verbs].filter((v) => name === v || name.startsWith(`${v} `)).sort((x, y) => y.length - x.length)[0];
      expect(verb, `\`${name}\` is no act the table takes`).toBeDefined();
      if (name !== verb) expect(things.has(name.slice(verb.length + 1)), `\`${name}\` names no thing of the table`).toBe(true);
    }
    // The table's hand inputs are the hands' own: the section names every one of them, so that none is left to nobody.
    for (const verb of HAND_VERBS) expect(ruling.includes(`\`${verb}\``), `the hand input \`${verb}\` has no reporter`).toBe(true);
  });

  it('gives the two hand inputs of its point 4 in a shape the table takes', () => {
    // The shapes as the text writes them: the fields of each are read from the text, and the table is stepped with them.
    const shapes = [...ruling.matchAll(/`tick\.act\(\{ verb: '([a-z ]+)'(?:, ([a-z]+)(?:: ([A-Za-z.]+))?)? \}/g)].map((m) => ({ verb: m[1], field: m[2], from: m[3] }));
    expect(shapes.map((s) => s.verb).sort()).toEqual(['lose', 'wait']);
    const wait = shapes.find((s) => s.verb === 'wait')!;
    const lose = shapes.find((s) => s.verb === 'lose')!;
    expect([wait.field, wait.from]).toEqual(['seconds', 'tick.world.tickSeconds']);
    expect([lose.field, lose.from]).toEqual(['thing', undefined]);
    const world = makeWorld(readWalkSources(ROOT), []);
    const tool = table.tools[0].id;
    const start = startWalk(table, world.sources.config.seed).walker;
    // A wait of one tick holds and is refused below zero; without its field it passes no time.
    const waited = step(table, start, { verb: wait.verb, [wait.field!]: world.tickSeconds });
    expect(waited.ok).toBe(true);
    expect(step(table, start, { verb: wait.verb, [wait.field!]: -world.tickSeconds }).ok).toBe(false);
    // A thing not yet the walker's is not his to lose; one in his hand is, once.
    expect(step(table, start, { verb: lose.verb, [lose.field!]: tool }).ok).toBe(false);
    const held = { ...start, tools: { ...start.tools, [tool]: 'hand' as const } };
    const lost = step(table, held, { verb: lose.verb, [lose.field!]: tool });
    expect(lost.ok).toBe(true);
    expect(lost.walker.tools[tool]).toBe('lost');
    expect(step(table, lost.walker, { verb: lose.verb, [lose.field!]: tool }).ok).toBe(false);
    // The seconds the text names for the lost thing bring it back, counted in waits of one tick.
    let w = lost.walker;
    const ticks = Math.ceil(table.numbers.returnSeconds / world.tickSeconds);
    for (let i = 0; i < ticks - 1; i += 1) w = step(table, w, { verb: wait.verb, [wait.field!]: world.tickSeconds }).walker;
    expect(w.tools[tool]).toBe('lost');
    for (let i = 0; i < 2; i += 1) w = step(table, w, { verb: wait.verb, [wait.field!]: world.tickSeconds }).walker;
    expect(w.tools[tool]).not.toBe('lost');
    for (const key of ['dropSeconds', 'returnSeconds']) expect(ruling.includes(`\`messages.${key}\``), key).toBe(true);
  });

  it('cites lines of contract.ts that hold the name it cites', () => {
    const cited = [...text.matchAll(/`contract\.ts` (\d+) to (\d+) \(`([^`]+)`\)/g)];
    expect(cited.length).toBeGreaterThanOrEqual(10);
    // Every mention of the file with a number is such a citation: none is left unchecked.
    expect([...text.matchAll(/`contract\.ts` \d/g)]).toHaveLength(cited.length);
    for (const [, from, to, name] of cited) {
      expect(Number(to), name).toBeLessThanOrEqual(contract.length);
      expect(Number(from), name).toBeLessThanOrEqual(Number(to));
      const lines = contract.slice(Number(from) - 1, Number(to)).join('\n');
      expect(lines.includes(name), `lines ${from} to ${to} of contract.ts do not hold \`${name}\``).toBe(true);
      // The lines begin at the name's own comment or line and end inside or at the end of what it names.
      expect(contract.slice(Number(from) - 1, Number(from) + 1).join('\n').includes(name) || /^\s*(\/\/|\/\*\*)/.test(contract[Number(from) - 1]), name).toBe(true);
    }
  });

  it('lists the states that need a place: every state the table walks into with no thing, no line, no step and no head, and no other', () => {
    const from = text.indexOf('**The places.**');
    const to = text.indexOf('**What moves.**');
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const listed = [...text.slice(from, to).matchAll(/`([a-z]+\.[A-Za-z0-9]+)`/g)].map((m) => m[1]).filter((id) => !id.endsWith('.ts'));
    const states = new Set(table.areas.flatMap((a) => a.states.map((s) => s.id)));
    for (const id of listed) expect(states.has(id), `\`${id}\` is no state of the table`).toBe(true);
    const needed = new Set(table.areas.flatMap((a) => a.acts).filter((a) => a.by === 'walker' && a.thing === undefined && a.line === undefined && a.step === undefined && a.head === undefined).map((a) => a.to));
    expect([...new Set(listed)].sort()).toEqual([...needed].sort());
    expect(new Set(listed).size).toBe(listed.length);
  });

  it('names functions that the files it names export', () => {
    for (const [file, names] of Object.entries({ 'timing.ts': ['spiderDropTicks', 'standingRiseMps', 'waterNext'], 'words.ts': ['wordsPlace'], 'logline.ts': ['logRunOf', 'swingAt', 'logShape'], 'state.ts': ['slotOf', 'floorAt', 'makeWorld', 'makeState', 'stepState'], 'free.ts': ['wetOf', 'passLists', 'crossingLists', 'playFree'] })) {
      const source = readFileSync(resolve(__dirname, file), 'utf8');
      for (const name of names) {
        expect(text.includes(`\`${name}`), name).toBe(true);
        expect(new RegExp(`export (function|const) ${name}\\b`).test(source), `${file} exports no ${name}`).toBe(true);
      }
    }
  });
});
