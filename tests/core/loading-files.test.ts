// The count of the world's model files beside the loading line (the lead's word SP-6 of Dec 14, 2026, point 2): an
// element of its own, so that the line's words stay whole, and no live region, so that a screen reader is not
// told each change. Held here with no browser: the words (src/copy.ts), the sentence made of them
// (src/capture/loading.ts, filesLine), the count the drawer of models gives (src/core/models.ts, fileCounts) and
// the element as index.html holds it. What the page does with them: tests/core/first-view-page.test.mjs.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FILES_EVERY_MS, LOADING_FILES_ID, LOADING_ID, filesLine } from '../../src/capture/loading.ts';
import { loadingFilesLine } from '../../src/capture/loading.ts';
import { FILES_LOADED_WORDS, FILES_NOT_LOADED_WORDS, LOADING_WORDS } from '../../src/copy.ts';
import { MODEL_ENDING, PUBLIC_DIR } from '../../src/core/models.ts';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { faultsOf, NO_TURN, type BuiltModel, type StandIn } from '../../src/core/draw.ts';
import type { LookHook } from '../../src/core/look-hook.ts';
import { ModelsDrawer } from '../../src/core/models.ts';
import { StandInWorld, type StandInNumbers, type WorldPicture } from '../../src/core/standins.ts';

const ROOT = resolve(__dirname, '..', '..');
const html = readFileSync(resolve(ROOT, 'index.html'), 'utf8');

describe('the count of the world\'s files beside the loading line', () => {
  it('says how many of the files are loaded, in the words of src/copy.ts with the numbers put in', () => {
    // The count is of the model files alone, and the sentence says so (the lead's word SP-11 of Dec 14, 2026, point 2).
    expect(FILES_LOADED_WORDS).toBe('{loaded} of {files} model files loaded.');
    expect(filesLine({ files: 329, loading: 329, failed: 0 })).toBe('0 of 329 model files loaded.');
    expect(filesLine({ files: 329, loading: 86, failed: 0 })).toBe('243 of 329 model files loaded.');
    expect(filesLine({ files: 329, loading: 0, failed: 0 })).toBe('329 of 329 model files loaded.');
  });

  it('where a file failed, says how many did not load, and counts none of them as loaded', () => {
    expect(FILES_NOT_LOADED_WORDS).toBe('{failed} did not load.');
    expect(filesLine({ files: 329, loading: 10, failed: 2 })).toBe('317 of 329 model files loaded. 2 did not load.');
    expect(filesLine({ files: 329, loading: 0, failed: 1 })).toBe('328 of 329 model files loaded. 1 did not load.');
    // Nothing failed: the second sentence is not there at all.
    expect(filesLine({ files: 329, loading: 0, failed: 0 })).not.toContain('did not load');
  });

  it('says nothing where the count is not known or names no file: the element then stays hidden', () => {
    expect(filesLine(null)).toBe('');
    expect(filesLine({ files: 0, loading: 0, failed: 0 })).toBe('');
  });

  it('names no size, and leaves no name in braces unfilled', () => {
    for (const counts of [{ files: 5, loading: 5, failed: 0 }, { files: 5, loading: 1, failed: 2 }]) {
      expect(filesLine(counts)).not.toMatch(/[{}]|\d\s*(?:MB|GB|KB)/);
    }
  });

  it('is read by a timer of the page a few times a second', () => {
    expect(FILES_EVERY_MS).toBeGreaterThanOrEqual(100);
    expect(FILES_EVERY_MS).toBeLessThanOrEqual(1000);
  });

  it('says what the first view waits for after every model loaded', () => {
    const counts = { files: 3, loading: 0, failed: 0 };
    const view = { first: true, waiting: true };
    expect(loadingFilesLine(counts, { ...view, worldCame: false })).toBe('3 of 3 model files loaded. Preparing the scene.');
    expect(loadingFilesLine(counts, { ...view, worldCame: true })).toBe('3 of 3 model files loaded. Drawing the first view.');
  });

  it('leaves unknown, empty, incomplete or failed counts alone in both phases', () => {
    for (const worldCame of [false, true]) {
      for (const counts of [null, { files: 0, loading: 0, failed: 0 }, { files: 3, loading: 1, failed: 0 }, { files: 3, loading: 0, failed: 1 }]) {
        expect(loadingFilesLine(counts, { first: true, waiting: true, worldCame })).toBe(filesLine(counts));
      }
    }
  });

  it('keeps the plain count outside the first view and on dismissal, including failures', () => {
    for (const worldCame of [false, true]) {
      for (const failed of [0, 1]) {
        const counts = { files: 3, loading: 0, failed };
        expect(loadingFilesLine(counts, { first: false, waiting: true, worldCame })).toBe(filesLine(counts));
        expect(loadingFilesLine(counts, { first: true, waiting: false, worldCame })).toBe(filesLine(counts));
      }
    }
  });
});

describe('the count\'s element in index.html', () => {
  const line = `<p id="${LOADING_ID}" role="status">${LOADING_WORDS}</p>`;
  const count = `<p id="${LOADING_FILES_ID}" hidden></p>`;

  it('is an element of its own, the line\'s next sibling, hidden and empty until the script writes it; the line holds its own words alone', () => {
    expect(html.split(line).length, 'the line, whole, once').toBe(2);
    expect(html.split(count).length, 'the count, once').toBe(2);
    expect(html.split(`${line}\n    ${count}`).length, 'the count follows the line').toBe(2);
    expect(html.split(`id="${LOADING_FILES_ID}"`).length, 'the id stands once').toBe(2);
  });

  it('is no live region: it carries no role and no aria attribute, and Begin is described by the line alone', () => {
    const tag = html.slice(html.indexOf(`<p id="${LOADING_FILES_ID}"`), html.indexOf('>', html.indexOf(`<p id="${LOADING_FILES_ID}"`)) + 1);
    expect(tag).toBe(`<p id="${LOADING_FILES_ID}" hidden>`);
    expect(tag).not.toMatch(/role=|aria-/);
    expect(html).toContain(`aria-describedby="${LOADING_ID}"`);
    expect(html).not.toMatch(new RegExp(`aria-(?:describedby|labelledby|controls)="[^"]*${LOADING_FILES_ID}`));
  });

  it('takes no press, and its rule names no ground of its own: the style gives it a place and a colour of letters alone', () => {
    const rule = html.split('\n').find((row) => row.trim().startsWith(`#${LOADING_FILES_ID} {`)) ?? '';
    expect(rule).toContain('pointer-events: none;');
    expect(rule).not.toMatch(/background/);
    expect(html).toContain(`#${LOADING_FILES_ID}[hidden] { display: none; }`);
  });
});

// A model whose file did not come stands as the stand-in its thing carries (src/core/draw.ts, BuiltModel,
// `failedStandIn`): in the picture the drawer lays and hands the look (`setPicture`), flagged as the stand-in it
// is, where the thing is now. Held with no browser and no file: the reader is the test's own.
describe('the stand-in of a model whose file was refused', () => {
  const raw = readRawConfig(ROOT) as { formats: { captureFovDegrees: number }; engine: Record<string, number> };
  const e = raw.engine;
  const numbers: StandInNumbers = {
    fovWidthDegrees: raw.formats.captureFovDegrees, nearM: e.cameraNearM, farM: e.cameraFarM,
    greyMiddle01: e.standInGreyMiddle01, greyUp01: e.standInGreyUp01, greyRight01: e.standInGreyRight01, greyBack01: e.standInGreyBack01,
    greyWater01: e.standInGreyWater01, rigGreyShare01: e.standInRigGreyShare01, roundSides: e.standInRoundSidesCount,
  };
  const UNIT = 'first';
  const PART = `${UNIT}.crate`;
  const fileOf = (name: string) => `${PUBLIC_DIR}/models/${UNIT}/${name}${MODEL_ENDING}`;
  const refused = () => Promise.reject<ArrayBuffer>(new Error('the site answered 404'));
  // The list hands the model and the stand-in it carries at one pose: the stand-in shown is the one of the list laid last.
  const model = (z: number, more: Partial<BuiltModel> = {}): BuiltModel => {
    const pose = { p: [0, 1, z] as [number, number, number], q: NO_TURN };
    return {
      is: 'model', part: PART, unit: UNIT, standIn: false, file: fileOf('crate'), pose,
      failedStandIn: { is: 'standin', part: PART, unit: UNIT, standIn: true, shape: { kind: 'box', size: [1, 1, 1] }, pose },
      ...more,
    };
  };
  const picture = (things: WorldPicture['things']): WorldPicture => ({ things, eyes: { p: [0, 1.5, 5], q: NO_TURN } });
  const made = (read: (address: string) => Promise<ArrayBuffer>, tierOf: (() => string) | null = null, distanceOf: (() => number) | null = null) => {
    const asked: string[] = [];
    const handed: WorldPicture[] = [];
    const drawer = new ModelsDrawer('http://site.test/', (address) => {
      asked.push(address);
      return read(address);
    }, null, tierOf, distanceOf);
    const look = { setPicture: (p: WorldPicture) => { handed.push(p); } } as unknown as LookHook;
    const world = new StandInWorld(numbers, drawer, look);
    /** The stand-ins of the part in the picture the look was handed last. */
    const shown = () => (handed[handed.length - 1]?.things ?? []).filter((t): t is StandIn => t.is === 'standin' && t.part === PART);
    return { asked, handed, drawer, world, shown };
  };
  /** A whole binary glTF made here: one triangle, its corners in the file's own chunk; no map, no address, no other file. */
  const wholeModel = (): ArrayBuffer => {
    const json = new TextEncoder().encode(JSON.stringify({
      asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: 'crate', mesh: 0 }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
      accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0], max: [1, 1, 0] }],
      bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 36 }], buffers: [{ byteLength: 36 }],
    }));
    const room = Math.ceil(json.length / 4) * 4;
    const bytes = new Uint8Array(12 + 8 + room + 8 + 36);
    const view = new DataView(bytes.buffer);
    // The header: "glTF", version 2, the length of the whole. Then the chunk "JSON", filled out with spaces, and the chunk "BIN".
    view.setUint32(0, 0x46546c67, true);
    view.setUint32(4, 2, true);
    view.setUint32(8, bytes.length, true);
    view.setUint32(12, room, true);
    view.setUint32(16, 0x4e4f534a, true);
    bytes.fill(0x20, 20, 20 + room);
    bytes.set(json, 20);
    view.setUint32(20 + room, 36, true);
    view.setUint32(24 + room, 0x004e4942, true);
    [0, 0, 0, 1, 0, 0, 0, 1, 0].forEach((v, i) => view.setFloat32(28 + room + 4 * i, v, true));
    return bytes.buffer;
  };

  it('stands once the file is refused: the thing\'s own stand-in, flagged, at the thing\'s pose; nothing is read again and the count stays', async () => {
    const { asked, drawer, world, shown } = made(refused);
    world.show(picture([model(-2)]));
    await world.settled();
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 1 });
    expect(shown()).toHaveLength(1);
    expect(shown()[0]).toMatchObject({ is: 'standin', part: PART, unit: UNIT, standIn: true, shape: { kind: 'box', size: [1, 1, 1] }, pose: { p: [0, 1, -2], q: NO_TURN } });
    expect(shown()[0].piece).toBeUndefined();
    expect(world.standIn, 'the picture says that a stand-in stands in it').toBe(true);
    expect(world.describe().standIn).toBe(true);
    expect(world.standInParts()).toEqual([{ part: PART, unit: UNIT, pieces: 1 }]);
    const ball = world.ballOfPart(PART);
    expect(ball, 'the drawer holds a shape of the part').not.toBeNull();
    [0, 1, -2].forEach((v, i) => expect(ball!.middle[i]).toBeCloseTo(v, 6));
    // Laid again and waited for again: no second read, no second failure, no second stand-in and no second shape.
    const built = world.describe().shapesBuilt;
    world.show(picture([model(-2)]));
    await world.settled();
    await world.settled();
    world.show(picture([model(-2)]));
    expect(asked).toHaveLength(1);
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 1 });
    expect(drawer.describe().failed).toHaveLength(1);
    expect(shown()).toHaveLength(1);
    expect(world.standInParts()).toEqual([{ part: PART, unit: UNIT, pieces: 1 }]);
    expect(world.describe().shapesBuilt).toBe(built);
    // The thing has moved: the one stand-in is where the thing is now, and none is left where it was.
    world.show(picture([model(3)]));
    expect(shown()).toHaveLength(1);
    expect(shown()[0].pose.p).toEqual([0, 1, 3]);
    expect(world.ballOfPart(PART)!.middle[2]).toBeCloseTo(3, 6);
    expect(world.describe().shapesBuilt).toBe(built);
    expect(asked).toHaveLength(1);
  });

  it('does not stand while the file is still being read; once it is refused, the next laying shows it with no wait', async () => {
    let refuse: (why: Error) => void = () => undefined;
    const { asked, drawer, world, shown } = made(() => new Promise<ArrayBuffer>((_come, fail) => {
      refuse = fail;
    }));
    world.show(picture([model(-2)]));
    world.show(picture([model(-2)]));
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 1, failed: 0 });
    expect(shown()).toEqual([]);
    expect(world.standIn).toBe(false);
    expect(world.standInParts()).toEqual([]);
    expect(world.ballOfPart(PART)).toBeNull();
    refuse(new Error('the site answered 404'));
    // Finish the read alone, without laying the picture. The next frame must do the laying.
    await drawer.settled();
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 1 });
    world.show(picture([model(-2)]));
    expect(shown()).toHaveLength(1);
    expect(asked).toHaveLength(1);
  });

  it('goes with the thing: a list that names the model no more shows no stand-in of it', async () => {
    const { world, shown } = made(refused);
    world.show(picture([model(-2)]));
    await world.settled();
    expect(shown()).toHaveLength(1);
    world.show(picture([]));
    expect(shown()).toEqual([]);
    expect(world.standIn).toBe(false);
    expect(world.ballOfPart(PART)).toBeNull();
    await world.settled();
    expect(shown()).toEqual([]);
    expect(world.standInParts()).toEqual([]);
  });

  it('shows nothing for a refused model that carries no stand-in', async () => {
    const { drawer, world, shown } = made(refused);
    const bare = model(-2);
    delete bare.failedStandIn;
    world.show(picture([bare]));
    await world.settled();
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 1 });
    expect(shown()).toEqual([]);
    expect(world.standIn).toBe(false);
    expect(world.ballOfPart(PART)).toBeNull();
  });

  it('is not shown at a tier whose file loads, and is shown at the tier whose file was refused, with no read of it again', async () => {
    let tier = 'coarse';
    const { asked, drawer, world, shown } = made((address) => (address.endsWith(`fine${MODEL_ENDING}`) ? Promise.resolve(wholeModel()) : refused()), () => tier);
    const thing = () => model(-2, { files: { fine: fileOf('fine') } });
    world.show(picture([thing()]));
    await world.settled();
    expect(shown(), 'the file of the first tier was refused').toHaveLength(1);
    tier = 'fine';
    world.show(picture([thing()]));
    expect(shown(), 'the file of the new tier is still being read').toEqual([]);
    await world.settled();
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 0 });
    expect(drawer.describe().drawn).toBe(1);
    expect(shown()).toEqual([]);
    expect(world.standIn).toBe(false);
    expect(world.standInParts()).toEqual([]);
    tier = 'coarse';
    world.show(picture([thing()]));
    await world.settled();
    expect(shown()).toHaveLength(1);
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 1 });
    expect(asked).toHaveLength(2);
  });

  // The stand-in a thing carries stands where it says itself: here, not where the model stands.
  const AWAY: [number, number, number] = [4, 2, -6];
  const carrying = (more: Partial<BuiltModel> = {}): BuiltModel => {
    const thing = model(-2, more);
    return { ...thing, failedStandIn: { ...thing.failedStandIn!, pose: { p: AWAY, q: NO_TURN } } };
  };

  it('stands at its own pose once bytes that are no model came, by a laying of the models alone; a second such laying hands the look nothing', async () => {
    const { asked, handed, drawer, world, shown: last } = made(() => Promise.resolve(new ArrayBuffer(0)));
    world.show(picture([carrying()]));
    expect(last()).toEqual([]);
    await drawer.settled();
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 1 });
    world.prepareModels();
    expect(last()).toHaveLength(1);
    expect(last()[0].pose).toEqual({ p: AWAY, q: NO_TURN });
    const ball = world.ballOfPart(PART);
    expect(ball, 'the drawer holds a shape of the part').not.toBeNull();
    AWAY.forEach((v, i) => expect(ball!.middle[i]).toBeCloseTo(v, 6));
    // Nothing has changed since: the look is handed no picture again, and nothing is read again.
    const times = handed.length;
    world.prepareModels();
    expect(handed).toHaveLength(times);
    expect(last()).toHaveLength(1);
    expect(asked).toHaveLength(1);
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 1 });
  });

  it('does not stand for a path that is no file of the site: no bytes were asked for, so no read was refused', async () => {
    const { asked, drawer, world, shown: last } = made(refused);
    // A step up in the path: the drawer names no address for it and asks the reader for nothing.
    world.show(picture([carrying({ file: `${PUBLIC_DIR}/models/../crate${MODEL_ENDING}` })]));
    await drawer.settled();
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 1 });
    world.prepareModels();
    expect(asked).toEqual([]);
    expect(last()).toEqual([]);
    expect(world.ballOfPart(PART)).toBeNull();
    expect(world.standIn).toBe(false);
  });

  it('does not stand for a file that came whole and holds no node of the thing\'s name: the failed count is of reads alone', async () => {
    const { asked, drawer, world, shown: last } = made(() => Promise.resolve(wholeModel()));
    world.show(picture([carrying({ node: 'lid' })]));
    await drawer.settled();
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 0 });
    world.prepareModels();
    // The file is loaded and the thing is not drawn: said among the drawer's rows, and counted as no failed file.
    expect(drawer.describe().drawn).toBe(0);
    expect(drawer.describe().failed.map((row) => row.node)).toEqual(['lid']);
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 0 });
    expect(last()).toEqual([]);
    expect(world.ballOfPart(PART)).toBeNull();
    expect(world.standIn).toBe(false);
    expect(asked).toHaveLength(1);
  });

  it('reuses the pending read ahead, then tries the file on demand and stands in only if that read fails', async () => {
    const thing = model(-2);
    const demand: { misses: number; counts: ReturnType<ModelsDrawer['fileCounts']>; substitute: StandIn | null }[] = [];
    const { asked, drawer, world, shown } = made((): Promise<ArrayBuffer> => {
      // Record the first instant of the foreground read, before its own rejection. The spare has already missed.
      if (asked.length === 2) demand.push({ misses: drawer.aheadFailures().length, counts: drawer.fileCounts(), substitute: drawer.substituteOf(thing) });
      return refused();
    }, null, () => 0);
    world.show(picture([]));
    world.askAhead([{ file: thing.file }]);
    expect(asked).toHaveLength(1);
    // Ask for the part before the spare has finished. The file is still pending, not missing.
    world.show(picture([thing]));
    expect(asked).toHaveLength(1);
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 1, failed: 0 });
    expect(shown()).toEqual([]);
    expect(world.standIn).toBe(false);
    expect(world.ballOfPart(PART)).toBeNull();
    await drawer.settled();
    expect(drawer.aheadFailures()).toEqual([{ file: thing.file, why: 'the site answered 404' }]);
    expect(demand).toEqual([{ misses: 1, counts: { files: 1, loading: 1, failed: 0 }, substitute: null }]);
    expect(asked).toHaveLength(2);
    expect(asked[1]).toBe(asked[0]);
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 1 });
    world.prepareModels();
    expect(shown()).toEqual([thing.failedStandIn]);
    expect(world.ballOfPart(PART)).not.toBeNull();
    expect(asked).toHaveLength(2);
  });

  it('builds no second shape while the piece before is kept for a file that was refused; it stands once the list asks to keep that piece no more', async () => {
    const { asked, drawer, world, shown } = made((address) => (address.endsWith(`fine${MODEL_ENDING}`) ? Promise.resolve(wholeModel()) : refused()));
    // One part in two pieces, each with the stand-in of its own piece.
    const pieceOf = (piece: string, more: Partial<BuiltModel> = {}): BuiltModel => {
      const thing = model(-2, { piece, ...more });
      return { ...thing, failedStandIn: { ...thing.failedStandIn!, piece } };
    };
    world.show(picture([pieceOf('whole', { file: fileOf('fine') })]));
    await world.settled();
    expect(drawer.rootsOf(PART)).toHaveLength(1);
    const built = world.describe().shapesBuilt;
    // The cut piece takes its place and its file is refused: the whole piece stays drawn, alone.
    world.show(picture([pieceOf('cut', { keepPieceWhileLoading: 'whole' })]));
    await world.settled();
    world.show(picture([pieceOf('cut', { keepPieceWhileLoading: 'whole' })]));
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 1 });
    expect(drawer.rootsOf(PART)).toHaveLength(1);
    expect(shown()).toEqual([]);
    expect(world.standIn).toBe(false);
    expect(world.describe().shapesBuilt).toBe(built);
    // The list asks to keep it no more: the whole piece goes, and the cut piece's own stand-in stands.
    world.show(picture([pieceOf('cut')]));
    expect(drawer.rootsOf(PART)).toEqual([]);
    expect(shown()).toHaveLength(1);
    expect(shown()[0]).toMatchObject({ part: PART, unit: UNIT, piece: 'cut', standIn: true });
    expect(world.ballOfPart(PART)).not.toBeNull();
    expect(asked).toHaveLength(2);
  });

  it('takes no stand-in that is not the thing\'s own: one without the flag, or of another part, unit or piece, is a fault of the list and never stands', async () => {
    const good = model(-2);
    const units = [UNIT, 'second'];
    expect(faultsOf([good], units)).toEqual([]);
    const wrongs: Record<string, object> = { flag: { standIn: false }, part: { part: `${UNIT}.barrel` }, unit: { unit: 'second' }, piece: { piece: 'lid' } };
    for (const [what, wrong] of Object.entries(wrongs)) {
      const thing = { ...good, failedStandIn: { ...good.failedStandIn!, ...wrong } } as BuiltModel;
      // More faults than the same list has with the stand-in that is the thing's own.
      expect(faultsOf([thing], units).length, what).toBeGreaterThan(faultsOf([good], units).length);
      const { drawer, world } = made(refused);
      world.show(picture([thing]));
      await world.settled();
      world.show(picture([thing]));
      expect(drawer.fileCounts(), what).toEqual({ files: 1, loading: 0, failed: 1 });
      expect(world.standIn, what).toBe(false);
      expect(world.standInParts(), what).toEqual([]);
      expect(world.describe().shapesBuilt, what).toBe(0);
    }
  });

  it('hands exactly one visible piece to each sample before, during and after a replacement read', async () => {
    const pieceOf = (piece: string, more: Partial<BuiltModel> = {}): BuiltModel => {
      const thing = model(-2, { piece, ...more });
      return { ...thing, failedStandIn: { ...thing.failedStandIn!, piece } };
    };
    for (const comes of [true, false]) {
      let come: (bytes: ArrayBuffer) => void = () => undefined;
      let fail: (why: Error) => void = () => undefined;
      const asked: string[] = [];
      // The whole piece's file comes at once; the read of the piece that replaces it is held until the test says.
      const drawer = new ModelsDrawer('http://site.test/', (address) => {
        asked.push(address);
        return address.endsWith(`fine${MODEL_ENDING}`) ? Promise.resolve(wholeModel()) : new Promise<ArrayBuffer>((c, f) => {
          come = c;
          fail = f;
        });
      });
      // What the look's sample is handed: of the scene's visible nodes, the ones that say the part, each by its piece and its flag.
      const seen: { piece: unknown; standIn: unknown }[][] = [];
      const world = new StandInWorld(numbers, drawer, { lights: () => ({}), drawSample: (_ctx, scene) => {
        const tagged: { piece: unknown; standIn: unknown }[] = [];
        scene.group.traverseVisible((o) => {
          if (o.userData.part === PART) tagged.push({ piece: o.userData.piece, standIn: o.userData.standIn });
        });
        seen.push(tagged);
      } } as LookHook);
      const sample = () => {
        const count = seen.length;
        world.drawSample({ diagnostic: null, camera: world.camera } as Parameters<StandInWorld['drawSample']>[0]);
        expect(seen, 'one new observation for this sample').toHaveLength(count + 1);
        return seen[count];
      };
      world.show(picture([pieceOf('whole', { file: fileOf('fine') })]));
      await drawer.settled();
      world.prepareModels();
      expect(sample(), 'the whole piece').toEqual([{ piece: 'whole', standIn: false }]);
      // The cut piece takes its place and asks that the whole one be kept: while its file is read, the whole one alone.
      world.show(picture([pieceOf('cut', { keepPieceWhileLoading: 'whole' })]));
      expect(drawer.fileCounts()).toEqual({ files: 1, loading: 1, failed: 0 });
      expect(asked).toHaveLength(2);
      expect(sample(), 'the replacement is being read').toEqual([{ piece: 'whole', standIn: false }]);
      if (comes) come(wholeModel());
      else fail(new Error('the site answered 404'));
      await drawer.settled();
      world.prepareModels();
      expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: comes ? 0 : 1 });
      // Come: the cut piece alone. Refused: the whole piece still, kept, and no stand-in beside it.
      expect(sample(), comes ? 'the replacement came' : 'the replacement was refused').toEqual([{ piece: comes ? 'cut' : 'whole', standIn: false }]);
      world.prepareModels();
      expect(sample(), 'laid again, nothing changed').toEqual([{ piece: comes ? 'cut' : 'whole', standIn: false }]);
      // The list asks to keep the whole piece no more: the file that came stays; for the one refused, its own stand-in stands alone.
      world.show(picture([pieceOf('cut')]));
      expect(sample(), 'kept no more').toEqual([{ piece: 'cut', standIn: !comes }]);
      expect(asked, 'no retry on the next sample').toHaveLength(2);
    }
  });
});

describe('the count the drawer of models gives', () => {
  const at = (unit: string, name: string, z: number) => ({
    is: 'model' as const, part: `${unit}.${name}`, unit, standIn: false as const,
    file: `${PUBLIC_DIR}/models/${unit}/${name}${MODEL_ENDING}`, pose: { p: [0, 0, z] as [number, number, number], q: [0, 0, 0, 1] as [number, number, number, number] },
  });
  // Three things of two files, and one file more: a file that two things name is counted once.
  const list = [at('first', 'a', -1), at('first', 'a', -3), at('first', 'b', 2), at('first', 'c', 4)];

  it('counts each file of the shown list once; one on its way or not yet asked for is loading, one whose bytes are no model has failed', async () => {
    const { ModelsDrawer } = await import('../../src/core/models.ts');
    const asked: { come: () => void; fail: () => void }[] = [];
    const read = () => new Promise<ArrayBuffer>((come, fail) => asked.push({ come: () => come(new ArrayBuffer(0)), fail: () => fail(new Error('the site answered 404')) }));
    const drawer = new ModelsDrawer('http://site.test/', read);
    expect(drawer.fileCounts(), 'no list is shown').toEqual({ files: 0, loading: 0, failed: 0 });
    drawer.show(list, undefined);
    expect(drawer.fileCounts()).toEqual({ files: 3, loading: 3, failed: 0 });
    asked[0].fail();
    await expect.poll(() => drawer.fileCounts()).toEqual({ files: 3, loading: 2, failed: 1 });
    asked[1].come();
    asked[2].come();
    await drawer.settled();
    // The bytes of this test are no model, so each file that came is told as failed too: none is left on its way.
    expect(drawer.fileCounts()).toEqual({ files: 3, loading: 0, failed: 3 });
    expect(drawer.fileCounts().failed).toBe(drawer.describe().failed.length);
  });
});
