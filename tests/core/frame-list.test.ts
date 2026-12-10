// What the record of a frame of a take tells of the stand-in parts of its own list (src/capture/record-list.ts,
// standInsOfDraw and FrameLists): the difference against the page's one copy of its opening list, held by two sums,
// under a cap of bytes. No page is opened here and nothing is drawn: the rows are plain, and where the page's own
// keeping is held the drawer of stand-ins is shown two lists of the small world, one after the other.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { builtWaterOf, NO_TURN, standInsOf, type BuiltModel } from '../../src/core/draw.ts';
import { StandInWorld, type StandInNumbers, type WorldPicture } from '../../src/core/standins.ts';
import {
  FrameLists, LIST_OF, listOfDraw, openingListOf, sha256Hex, STAND_INS_OF_DRAW_CAP_BYTES, standInsOfDraw, sumTextOf,
  type ListStandIn, type StandInsOfDraw,
} from '../../src/capture/record-list.ts';
import { SMALL_COLLIDERS, SMALL_FLOOR, SMALL_PATH, smallWorld, UNREAD_WORLD } from './small-world/small-world.ts';

// One fixed list with the text its sum is taken over and that sum, as literals. The tools' side holds the same
// three literals in its own test, so that the two texts cannot drift apart unseen. The rows stand out of order here.
const FIXED: ListStandIn[] = [
  { part: 'fix.pool', unit: 'fix', pieces: 1 },
  { part: 'fix.arch', unit: 'fix', pieces: 3 },
  { part: 'fix.bank', unit: 'fix', pieces: 2 },
];
const FIXED_TEXT = '[{"part":"fix.arch","unit":"fix","pieces":3},{"part":"fix.bank","unit":"fix","pieces":2},{"part":"fix.pool","unit":"fix","pieces":1}]';
const FIXED_SHA256 = '90bca9b8ee7ec9a7bfa1f5bda83d23fa04859bd035fc16cfcc6c4292c49132a4';
// FIXED with one row more, whose id ends in a letter of two bytes in UTF-8 (e with an acute accent, written by its
// number): the text is 177 letters and 178 bytes, and its sum is over the bytes. The tools' side holds the same two
// lines, letter for letter, and looks for them here as text.
const ACCENT: ListStandIn[] = [...FIXED, { part: 'fix.caf\u00e9', unit: 'fix', pieces: 1 }];
const ACCENT_TEXT = '[{"part":"fix.arch","unit":"fix","pieces":3},{"part":"fix.bank","unit":"fix","pieces":2},{"part":"fix.caf\u00e9","unit":"fix","pieces":1},{"part":"fix.pool","unit":"fix","pieces":1}]';
const ACCENT_SHA256 = 'f8020a87b6b1e4ebd8bc28a003ddf2033efd824d30ba2833271c8819d0ee635c';
// The same list after one part left (fix.bank) and one joined (fix.idol): its sum, a literal too.
const MOVED: ListStandIn[] = [
  { part: 'fix.idol', unit: 'fix', pieces: 1 },
  { part: 'fix.arch', unit: 'fix', pieces: 3 },
  { part: 'fix.pool', unit: 'fix', pieces: 1 },
];
const MOVED_SHA256 = 'd0c3c62ccb4279cd75a1e3a196b696cb42bf2ba92bfa8726d86df0c87ec208c9';

const sha256OfNode = (text: string): string => createHash('sha256').update(text, 'utf8').digest('hex');
const bytesOf = (value: unknown): number => new TextEncoder().encode(JSON.stringify(value)).length;
/** As a tool reads the object: the opening's rows with joined laid over them and left taken out. */
const rowsFrom = (opening: readonly ListStandIn[], object: StandInsOfDraw): ListStandIn[] => {
  const rows = new Map(opening.map((row) => [row.part, row] as const));
  for (const row of object.joined!) rows.set(row.part, row);
  for (const part of object.left!) rows.delete(part);
  return [...rows.values()];
};
const piecesOf = (rows: readonly ListStandIn[]): number => rows.reduce((n, row) => n + row.pieces, 0);
/** The object of a draw of `rows` on a page that opened with `opening`. */
const told = async (opening: readonly ListStandIn[], rows: readonly ListStandIn[], sum = sha256Hex): Promise<StandInsOfDraw> =>
  standInsOfDraw(rows, await openingListOf(opening, sum), sum);

afterEach(() => vi.unstubAllGlobals());

describe('the text and the sum of a list of stand-in parts', () => {
  it('the text is the JSON of the rows sorted by part, each with part, unit and pieces in that order and no more, without spaces; the list handed in is left as it was', () => {
    const before = JSON.stringify(FIXED);
    expect(sumTextOf(FIXED)).toBe(FIXED_TEXT);
    expect(JSON.stringify(FIXED)).toBe(before);
    // The order the rows come in changes nothing, and neither does a key more on a row or the order of a row's keys.
    expect(sumTextOf([...FIXED].reverse())).toBe(FIXED_TEXT);
    const wide = FIXED.map((row) => ({ pieces: row.pieces, models: 4, unit: row.unit, part: row.part }));
    expect(sumTextOf(wide)).toBe(FIXED_TEXT);
    expect(sumTextOf([])).toBe('[]');
  });

  it('a letter of more than one byte: the text holds the letter itself and the sum is taken over its bytes in UTF-8, not over one byte a letter', async () => {
    expect([ACCENT_TEXT.length, new TextEncoder().encode(ACCENT_TEXT).length]).toEqual([177, 178]);
    expect(sumTextOf(ACCENT)).toBe(ACCENT_TEXT);
    expect(await sha256Hex(sumTextOf(ACCENT))).toBe(ACCENT_SHA256);
    expect(await sha256Hex(ACCENT_TEXT)).toBe(ACCENT_SHA256);
    expect(sha256OfNode(ACCENT_TEXT)).toBe(ACCENT_SHA256);
    // The sum over one byte a letter is another, and is not the one a record carries.
    expect(createHash('sha256').update(ACCENT_TEXT, 'latin1').digest('hex')).not.toBe(ACCENT_SHA256);
    expect((await told(FIXED, ACCENT)).sha256).toBe(ACCENT_SHA256);
  });

  it('the sum is the sha256 of that text in hex, and null where the page is given none', async () => {
    expect(await sha256Hex(FIXED_TEXT)).toBe(FIXED_SHA256);
    expect(sha256OfNode(FIXED_TEXT)).toBe(FIXED_SHA256);
    expect(await sha256Hex(sumTextOf(MOVED))).toBe(MOVED_SHA256);
    // A browser gives a page no crypto.subtle at an address that is not safe: the sum is then null, said and not guessed.
    vi.stubGlobal('crypto', undefined);
    expect(await sha256Hex(FIXED_TEXT)).toBeNull();
    vi.stubGlobal('crypto', {});
    expect(await sha256Hex(FIXED_TEXT)).toBeNull();
  });
});

describe('what a frame\'s record tells of the stand-in parts of its own list', () => {
  it('a draw of the opening\'s own list: the word draw, the counts, the two sums equal, nobody joined and nobody left', async () => {
    const object = await told(FIXED, [...FIXED].reverse());
    expect(object).toEqual({ listOf: LIST_OF.draw, parts: 3, pieces: 6, sha256: FIXED_SHA256, openingSha256: FIXED_SHA256, joined: [], left: [] });
    expect(Object.keys(object)).toEqual(['listOf', 'parts', 'pieces', 'sha256', 'openingSha256', 'joined', 'left']);
    expect(bytesOf(object)).toBeLessThanOrEqual(STAND_INS_OF_DRAW_CAP_BYTES);
  });

  it('a part gained and one lost: the one row in joined, the one id in left, the draw\'s sum its own and the opening\'s sum unmoved', async () => {
    const object = await told(FIXED, MOVED);
    expect(object).toEqual({
      listOf: LIST_OF.draw, parts: 3, pieces: 5, sha256: MOVED_SHA256, openingSha256: FIXED_SHA256,
      joined: [{ part: 'fix.idol', unit: 'fix', pieces: 1 }], left: ['fix.bank'],
    });
    // What a tool makes of it comes out at the frame's own rows: the same text, so the same sum, parts and pieces.
    const rows = rowsFrom(FIXED, object);
    expect(sumTextOf(rows)).toBe(sumTextOf(MOVED));
    expect(rows.length).toBe(object.parts);
    expect(piecesOf(rows)).toBe(object.pieces);
  });

  it('a part that stands in at both with another count, or under another unit, is told in joined with its row of this draw; joined and left are sorted', async () => {
    const drawn: ListStandIn[] = [
      { part: 'fix.pool', unit: 'other', pieces: 1 },
      { part: 'fix.zeta', unit: 'fix', pieces: 2 },
      { part: 'fix.bank', unit: 'fix', pieces: 5 },
      { part: 'fix.alfa', unit: 'fix', pieces: 1 },
    ];
    const object = await told(FIXED, drawn);
    expect(object.joined).toEqual([
      { part: 'fix.alfa', unit: 'fix', pieces: 1 },
      { part: 'fix.bank', unit: 'fix', pieces: 5 },
      { part: 'fix.pool', unit: 'other', pieces: 1 },
      { part: 'fix.zeta', unit: 'fix', pieces: 2 },
    ]);
    expect(object.left).toEqual(['fix.arch']);
    expect([object.parts, object.pieces]).toEqual([4, 9]);
    expect(sumTextOf(rowsFrom(FIXED, object))).toBe(sumTextOf(drawn));
    const emptied = await told([...FIXED, { part: 'fix.alfa', unit: 'fix', pieces: 1 }], []);
    expect(emptied).toMatchObject({ parts: 0, pieces: 0, joined: [], left: ['fix.alfa', 'fix.arch', 'fix.bank', 'fix.pool'] });
    expect(emptied.sha256).toBe(sha256OfNode('[]'));
  });

  it('the cap: the object never weighs more than 2,000 bytes; where it would, joined and left are null and the counts and both sums stay', async () => {
    expect(STAND_INS_OF_DRAW_CAP_BYTES).toBe(2000);
    const gained = (n: number): ListStandIn[] => Array.from({ length: n }, (_, i) => ({ part: `gain.part-${String(i).padStart(3, '0')}`, unit: 'gain', pieces: 2 }));
    let lastNamed = -1;
    let firstUnnamed = -1;
    for (let n = 0; n <= 60; n += 1) {
      const drawn = [...FIXED, ...gained(n)];
      const object = await told(FIXED, drawn);
      expect(bytesOf(object)).toBeLessThanOrEqual(STAND_INS_OF_DRAW_CAP_BYTES);
      expect([object.parts, object.pieces, object.sha256, object.openingSha256]).toEqual([3 + n, 6 + 2 * n, sha256OfNode(sumTextOf(drawn)), FIXED_SHA256]);
      // The whole object as this test makes it itself: it is told whole exactly where it is within the cap.
      const whole = { ...object, joined: gained(n), left: [] };
      if (bytesOf(whole) <= STAND_INS_OF_DRAW_CAP_BYTES) {
        expect(object).toEqual(whole);
        lastNamed = n;
      } else {
        expect([object.joined, object.left]).toEqual([null, null]);
        if (firstUnnamed < 0) firstUnnamed = n;
      }
    }
    // Both sides of the cap were met, and they lie side by side.
    expect(lastNamed).toBeGreaterThan(0);
    expect(firstUnnamed).toBe(lastNamed + 1);
    // Far over it, and a long list of parts that left, the same.
    const far = await told(FIXED, gained(400));
    expect(far).toMatchObject({ parts: 400, pieces: 800, joined: null, left: null });
    // Without a name it weighs what its word, its counts and its two sums of 64 letters weigh.
    expect(bytesOf(far)).toBeLessThan(300);
    const gone = await told(gained(400), FIXED);
    expect(gone).toMatchObject({ parts: 3, pieces: 6, sha256: FIXED_SHA256, joined: null, left: null });
  });

  it('the cap is of bytes, not of letters: an object of fewer than 2,000 letters that weighs more than 2,000 bytes names no part', async () => {
    // A part's id with a letter of two bytes in UTF-8 (e with an acute accent, written here by its number).
    const accented = (n: number): ListStandIn[] => Array.from({ length: n }, (_, i) => ({ part: `gain.${'\u00e9'.repeat(12)}-${String(i).padStart(2, '0')}`, unit: 'gain', pieces: 2 }));
    expect(new TextEncoder().encode('\u00e9').length).toBe(2);
    // 28 such rows: the whole object, as this test makes it itself, lies between the two measures.
    const drawn = [...FIXED, ...accented(28)];
    const object = await told(FIXED, drawn);
    const whole = { ...object, joined: accented(28), left: [] };
    expect(JSON.stringify(whole).length).toBeLessThan(STAND_INS_OF_DRAW_CAP_BYTES);
    expect(bytesOf(whole)).toBeGreaterThan(STAND_INS_OF_DRAW_CAP_BYTES);
    expect([object.joined, object.left]).toEqual([null, null]);
    expect(bytesOf(object)).toBeLessThanOrEqual(STAND_INS_OF_DRAW_CAP_BYTES);
    // The counts and the sums stay, and the draw's sum is of the text in UTF-8.
    expect([object.parts, object.pieces, object.sha256, object.openingSha256]).toEqual([31, 62, sha256OfNode(sumTextOf(drawn)), FIXED_SHA256]);
    // Fewer of them, within the cap by both measures, are told whole with their letters as they are.
    const few = await told(FIXED, [...FIXED, ...accented(10)]);
    expect(few.joined).toEqual(accented(10));
    expect(few.left).toEqual([]);
    expect(bytesOf(few)).toBeLessThanOrEqual(STAND_INS_OF_DRAW_CAP_BYTES);
  });

  it('the opening copy is the page\'s own: its rows are sorted and a later change of the list it was made from does not reach it', async () => {
    const handed: ListStandIn[] = FIXED.map((row) => ({ ...row }));
    const kept = await openingListOf(handed, sha256Hex);
    handed[0].pieces = 9;
    handed.push({ part: 'fix.late', unit: 'fix', pieces: 1 });
    expect(kept).toEqual({ rows: JSON.parse(FIXED_TEXT), sha256: FIXED_SHA256 });
    expect(await standInsOfDraw(FIXED, kept, sha256Hex)).toMatchObject({ sha256: FIXED_SHA256, openingSha256: FIXED_SHA256, joined: [], left: [] });
  });

  it('a page with no sum: both sums are null and the rest is told as ever', async () => {
    const none = async (): Promise<string | null> => null;
    expect(await told(FIXED, MOVED, none)).toEqual({
      listOf: LIST_OF.draw, parts: 3, pieces: 5, sha256: null, openingSha256: null,
      joined: [{ part: 'fix.idol', unit: 'fix', pieces: 1 }], left: ['fix.bank'],
    });
  });
});

// The page's own keeping, with the drawer itself: the small world as it opens, and a later state of it with its sheet
// of water built and one made file more that is drawn for a part that is still a stand-in.
const ROOT = resolve(__dirname, '..', '..');
const config = readRawConfig(ROOT) as {
  units: Record<string, unknown>;
  formats: { captureFovDegrees: number };
  walk: { eyeHeightM: number; bodyWidthM: number };
  messages: { readDistanceM: number };
  engine: Record<string, number>;
};
const unit = Object.keys(config.units)[0];
const e = config.engine;
const numbers: StandInNumbers = {
  fovWidthDegrees: config.formats.captureFovDegrees, nearM: e.cameraNearM, farM: e.cameraFarM,
  greyMiddle01: e.standInGreyMiddle01, greyUp01: e.standInGreyUp01, greyRight01: e.standInGreyRight01, greyBack01: e.standInGreyBack01,
  greyWater01: e.standInGreyWater01, rigGreyShare01: e.standInRigGreyShare01, roundSides: e.standInRoundSidesCount,
};
const opening: WorldPicture = {
  things: smallWorld(unit).draw({ swingTicks: 240, taken: false }, 0, UNREAD_WORLD),
  eyes: { p: [0, config.walk.eyeHeightM, 0], q: NO_TURN },
  colliders: SMALL_COLLIDERS,
  walker: { feet: [0, 0, 0], headY: config.walk.eyeHeightM, widthM: config.walk.bodyWidthM },
  path: [SMALL_PATH],
  floor: [{ outline: SMALL_FLOOR, y: 0 }],
  readDistanceM: config.messages.readDistanceM,
};
const pool = standInsOf(opening.things).find((s) => s.shape.kind === 'water')!;
const idol: BuiltModel = { is: 'model', part: 'small.idol', unit, standIn: true, file: 'public/models/small/idol.glb', pose: { p: [0, 0, 0], q: NO_TURN } };
const later: WorldPicture = { ...opening, things: [...opening.things.map((t) => (t === pool ? builtWaterOf(pool) : t)), idol] };

describe('the page keeps one copy of its opening list and tells each frame against it', () => {
  it('before any show there is nothing to tell; the copy is of the first show and no later show replaces it; its sum is made once', async () => {
    const sums: string[] = [];
    const counted = async (text: string): Promise<string | null> => { sums.push(text); return sha256Hex(text); };
    const lists = new FrameLists(counted);
    const world = new StandInWorld(numbers);
    expect(await lists.ofDraw(world)).toBeNull();
    expect(sums).toEqual([]);

    world.show(opening);
    lists.shown(world);
    const atOpening = world.standInParts();
    const openingSum = sha256OfNode(sumTextOf(atOpening));
    expect(atOpening.map((row) => row.part)).toContain(pool.part);
    const first = (await lists.ofDraw(world))!;
    expect(first).toEqual({ listOf: LIST_OF.draw, parts: atOpening.length, pieces: piecesOf(atOpening), sha256: openingSum, openingSha256: openingSum, joined: [], left: [] });

    // The take moves on: the drawer is shown the later list, and the page tells its keeping of that show too.
    world.show(later);
    lists.shown(world);
    const atLater = world.standInParts();
    const second = (await lists.ofDraw(world))!;
    expect(second.openingSha256).toBe(openingSum);
    expect(second.sha256).toBe(sha256OfNode(sumTextOf(atLater)));
    expect(second.sha256).not.toBe(openingSum);
    expect(second.left).toEqual([pool.part]);
    expect(second.joined!.map((row) => row.part)).toEqual([idol.part]);
    expect(sumTextOf(rowsFrom(atOpening, second))).toBe(sumTextOf(atLater));
    expect([second.parts, second.pieces]).toEqual([atLater.length, piecesOf(atLater)]);

    // And back: a frame at the opening's state again reads equal to the opening, against the same copy.
    world.show(opening);
    lists.shown(world);
    expect(await lists.ofDraw(world)).toEqual(first);
    // One sum for the copy, made at the first show, and one for each of the three draws: four in all.
    expect(sums.length).toBe(4);
    expect(sums.filter((text) => text === sumTextOf(atOpening)).length).toBe(3);
    // The frame's flat word is another function's and stays as it was.
    expect(listOfDraw('frame', world)).toEqual({ listOf: LIST_OF.opening });
  });

  it('the drawer is read in the step of the draw: a list it is shown while the sums are made does not reach the frame\'s object', async () => {
    const lists = new FrameLists(sha256Hex);
    const world = new StandInWorld(numbers);
    world.show(opening);
    lists.shown(world);
    world.show(later);
    const atLater = world.standInParts();
    const asked = lists.ofDraw(world);
    world.show(opening);
    const object = (await asked)!;
    expect(object.sha256).toBe(sha256OfNode(sumTextOf(atLater)));
    expect(object.left).toEqual([pool.part]);
    // Nor does a later change of the drawer's list reach the copy that was kept.
    expect(object.openingSha256).toBe(sha256OfNode(sumTextOf(world.standInParts())));
  });

  it('a page whose run starts again before it is open keeps the copy of the show after that start', async () => {
    const lists = new FrameLists(sha256Hex);
    const world = new StandInWorld(numbers);
    world.show(opening);
    lists.shown(world);
    lists.reopened();
    expect(await lists.ofDraw(world)).toBeNull();
    world.show(later);
    lists.shown(world);
    const atLater = world.standInParts();
    expect(await lists.ofDraw(world)).toMatchObject({ openingSha256: sha256OfNode(sumTextOf(atLater)), sha256: sha256OfNode(sumTextOf(atLater)), joined: [], left: [] });
  });
});

// The page's side of it lies in src/capture/interface.ts, which no test in node can run: these are its lines read as
// text. They say that the lines are there and in which order; that a page runs them is the page test's to show.
describe('where the page tells its keeping (src/capture/interface.ts, read as text)', () => {
  const text = readFileSync(resolve(ROOT, 'src/capture/interface.ts'), 'utf8');
  const between = (from: string, to: string): string => {
    const start = text.indexOf(from);
    expect(start, from).toBeGreaterThanOrEqual(0);
    const end = text.indexOf(to, start + from.length);
    expect(end, to).toBeGreaterThan(start);
    return text.slice(start, end);
  };
  const count = (inText: string, word: string): number => inText.split(word).length - 1;

  it('one keeping for the page, made with the page\'s one way to a sum; every show of the world is told to it, after the drawer was shown', () => {
    expect(count(text, 'new FrameLists(')).toBe(1);
    expect(count(text, 'const frameLists = new FrameLists(sha256Hex);')).toBe(1);
    // The sum is made in one place, src/capture/record-list.ts: the page holds no second copy of it.
    expect(count(text, 'function sha256Hex')).toBe(0);
    const show = between('  const showWorld = (): void => {', '\n  };\n');
    expect(count(text, 'grey!.show(')).toBe(1);
    expect(show.indexOf('grey!.show(')).toBeGreaterThan(0);
    expect(show.indexOf('frameLists.shown(grey!);')).toBeGreaterThan(show.indexOf('grey!.show('));
  });

  it('a frame of a take awaits the object after its draw and lays it into the record it returns', () => {
    const frame = between('    async frame(index: number): Promise<Record<string, unknown>> {', '\n    },\n');
    const draw = frame.indexOf("const record = drawAt(index / config.clock.captureFps, { kind: 'frame', index, tick, take: take.id });");
    const asked = frame.indexOf('const standIns = drawsWorld ? await frameLists.ofDraw(grey!) : null;');
    const laid = frame.indexOf('if (standIns !== null) record.standInsOfDraw = standIns;');
    expect(draw).toBeGreaterThan(0);
    expect(asked).toBeGreaterThan(draw);
    expect(laid).toBeGreaterThan(asked);
    expect(frame.indexOf('return record;')).toBeGreaterThan(laid);
    // Nothing is awaited between the draw and the reading of the drawer.
    expect(frame.slice(draw, asked)).not.toMatch(/\bawait\b/);
    expect(count(text, 'frameLists.ofDraw(')).toBe(1);
  });

  // This holds the PRESENCE of one line, not its effect. A page asked with part= and no preset= shows its start once
  // to find the part's unit and then starts its run again at that unit's preset; the opening its frames are drawn
  // from is the show after that start, so the keeping is told there to take its copy anew. Whether a page then
  // tells its frames against that copy is NOT PROVEN here: only a run of a page with part= can show it.
  it('where a page asked with part= and no preset= starts its run again, the keeping is told to take its copy anew (the line is there; its effect is not held here)', () => {
    const path = between("    if (partAsked !== null && params.get('preset') === null) {", '\n    }\n');
    const shown = path.indexOf('showWorld();');
    const moved = path.indexOf('preset = unitOfPart;');
    const started = path.indexOf('startRun(seed, preset);');
    const anew = path.indexOf('frameLists.reopened();');
    expect(shown).toBeGreaterThan(0);
    expect(moved).toBeGreaterThan(shown);
    expect(started).toBeGreaterThan(moved);
    expect(anew).toBeGreaterThan(started);
    // Nothing is shown between that start and the call, and the call stands nowhere else in the page.
    expect(path.slice(started, anew)).not.toContain('showWorld(');
    expect(count(text, 'frameLists.reopened(')).toBe(1);
    expect(count(text, "if (partAsked !== null && params.get('preset') === null) {")).toBe(1);
  });
});
