// The tree's take held to the kept file (the lead's words in the deputy's note n4509, Dec 12, 2026: "a listed test,
// or a landing step, holding the tree's take to the kept file"). The performer's whole take is played here once, in
// node, with no drawing, no page and no file written, as `npm run perform` plays it from this tree; its count of
// ticks and its sum must be the ones tools/kept-take.json keeps (tools/lib/kept-take-core.mjs).
//
// Why it is here: tests/tools/kept-take.test.mjs proves the tools on takes made by code and holds the kept file's
// form; it never plays the tree's take. From batch 167 to batch 184 main kept 41152 ticks while its tree made 41158,
// and no listed test was red. A head that means to move the take writes the kept file again in its own commit:
// npm run perform -- --take <whole>, then npm run take -- --file <its take> --write.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { KEPT_TAKE_FILE, compareKept, isWholeTake, readKept, sumOf, takeOf } from '../../tools/lib/kept-take-core.mjs';
import { worldOf } from '../../src/perform/perform-node.ts';
import { buildOf } from '../../src/perform/numbers.ts';
import { perform } from '../../src/perform/take.ts';

/** How long the one play of the whole take may take, in ms: the test's own, as wide as the creatures' shared take. */
const PLAY_MS = 1500000;

const root = rootPath();
const config = readConfig();
const keptNamed = KEPT_TAKE_FILE.join('/');

/** The whole take as this tree plays it, and its count and sum. */
let run = null;
let sum = null;

beforeAll(() => {
  const world = worldOf(root);
  run = perform(world, buildOf(world).wholeTake, world.sources.config.seed);
  sum = sumOf(takeOf(run.take));
}, PLAY_MS);

describe('the take this tree makes, held to the kept file', () => {
  it('is the performer\'s whole take, the one the kept file is of', () => {
    expect(run.name).toBe(config.performer.build.wholeTake);
    expect(isWholeTake(run.take, config)).toBe(true);
    expect(sum.ticks).toBeGreaterThan(0);
    expect(sum.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it('has the count of ticks the kept file keeps', () => {
    const kept = readKept(readFileSync(rootPath(...KEPT_TAKE_FILE), 'utf8'));
    expect(`${sum.ticks} ticks made by this tree`).toBe(`${kept.ticks} ticks made by this tree`);
  });

  it('has the sum the kept file keeps', () => {
    const kept = readKept(readFileSync(rootPath(...KEPT_TAKE_FILE), 'utf8'));
    expect(`sum ${sum.sha256} made by this tree`).toBe(`sum ${kept.sha256} made by this tree`);
  });

  it('is told THE SAME by the words the world\'s line and npm run take print', () => {
    const kept = readKept(readFileSync(rootPath(...KEPT_TAKE_FILE), 'utf8'));
    const { same, lines } = compareKept({ sum, kept, file: run.takeFile });
    expect(lines).toEqual([`kept take: THE SAME: ${kept.ticks} ticks, sum ${kept.sha256}, as ${keptNamed} keeps it`]);
    expect(same).toBe(true);
  });
});
