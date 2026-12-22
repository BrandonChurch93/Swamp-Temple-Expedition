// The drawer of built models: where the site serves a model's file, and which files it takes.
import { describe, expect, it } from 'vitest';
import { addressOfModel, MODEL_ENDING, PUBLIC_DIR } from './models.ts';

describe('a built model\'s file', () => {
  it('is a .glb under the public folder, in plain names, and is served under the site\'s own root', () => {
    expect(addressOfModel(`${PUBLIC_DIR}/models/landing/boat${MODEL_ENDING}`)).toBe(`models/landing/boat${MODEL_ENDING}`);
    expect(addressOfModel(`${PUBLIC_DIR}/a${MODEL_ENDING}`)).toBe(`a${MODEL_ENDING}`);
    for (const file of ['', `models/boat${MODEL_ENDING}`, `${PUBLIC_DIR}/models/boat.gltf`, `${PUBLIC_DIR}/../boat${MODEL_ENDING}`, `${PUBLIC_DIR}//boat${MODEL_ENDING}`, `${PUBLIC_DIR}/.hidden${MODEL_ENDING}`, `https://elsewhere.invalid/${PUBLIC_DIR}/boat${MODEL_ENDING}`, `/${PUBLIC_DIR}/boat${MODEL_ENDING}`, `${PUBLIC_DIR}/a b${MODEL_ENDING}`]) {
      expect(addressOfModel(file), file).toBeNull();
    }
  });
});

describe('the least distance of a light from one place', () => {
  it('stands in three.js\'s light chunk once, with three\'s own line kept for a light that carries none; a chunk without that line stops in words', async () => {
    const THREE = await import('three');
    const { LEAST_DISTANCE_CHUNK, withLeastDistance } = await import('./models.ts');
    const chunk = (THREE.ShaderChunk as Record<string, string>)[LEAST_DISTANCE_CHUNK.chunk];
    // The load of the drawer's file has changed the chunk: the held fall is in it once, and three's line once, under the other branch.
    expect(chunk.split('pointLight.decay < 0.0').length - 1).toBe(1);
    expect(chunk.split(LEAST_DISTANCE_CHUNK.was).length - 1).toBe(1);
    expect(chunk.split('max( lightDistance, - pointLight.decay )').length - 1).toBe(1);
    // three's own fall stands in the chunk word for word, once (the look lays its own line into it, look_builder's mail of 12:35 AM MT, Dec 4, 2026).
    expect(chunk.split('max( pow( lightDistance, decayExponent ), 0.01 )').length - 1).toBe(1);
    // Changed once: a second pass leaves the text as it is.
    expect(withLeastDistance(chunk)).toBe(chunk);
    expect(() => withLeastDistance('void main() {}')).toThrow(/holds the line of a light from one place 0 times, not once/);
  });
});

describe('the order in which a visitor\'s page asks for the files of the models', () => {
  const at = (unit: string, name: string, z: number) => ({
    is: 'model' as const, part: `${unit}.${name}`, unit, standIn: false as const,
    file: `${PUBLIC_DIR}/models/${unit}/${name}${MODEL_ENDING}`, pose: { p: [0, 0, z] as [number, number, number], q: [0, 0, 0, 1] as [number, number, number, number] },
  });
  // Three units along a line: the walker stands at the first; the list names the farthest first.
  const list = [at('far', 'a', -30), at('far', 'b', -40), at('first', 'a', -1), at('first', 'b', 2), at('next', 'a', -10), at('first', 'a', -3)];
  const nameOf = (address: string) => address.slice(address.indexOf('models/') + 'models/'.length, -MODEL_ENDING.length);
  const reader = () => {
    const asked: { name: string; come: () => void }[] = [];
    const read = (address: string) => new Promise<ArrayBuffer>((resolve) => asked.push({ name: nameOf(address), come: () => resolve(new ArrayBuffer(0)) }));
    return { asked, read, names: () => asked.map((file) => file.name) };
  };
  const soon = () => new Promise((resolve) => setTimeout(resolve, 0));

  // The real loader also accepts a self-contained glTF JSON buffer. Hold each read separately.
  function releaseLine() {
    const names: string[] = [], arrivals: (() => void)[] = [];
    const read = (address: string) => new Promise<ArrayBuffer>(resolve => {
      names.push(nameOf(address));
      arrivals.push(() => resolve(new TextEncoder().encode(JSON.stringify({
        asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: 'here' }],
      })).buffer));
    });
    const drawer = new ModelsDrawer('http://site.test/', read, null, () => 'rough', () => null);
    const show = (...things: BuiltModel[]) => drawer.show(things, undefined, [0, 0, 0]);
    const x = at('later', 'x', -5), y = at('later', 'y', -6);
    show();
    drawer.askAhead([x, y]);
    show(x);
    let settled = false;
    const wait = drawer.settled().then(() => { settled = true; });
    return { drawer, x, y, names, arrivals, show, wait, done: () => settled };
  }

  it('walk draw release: a terminal stop retires queued reads, not the in-flight file or visible demand', async () => {
    const { drawer, x, y, names, arrivals, show, wait, done } = releaseLine();
    expect(names).toEqual(['later/x']);
    drawer.stopAhead();
    drawer.askAhead([y]);
    await Promise.resolve();
    expect(done()).toBe(false);
    expect(drawer.loading).toBe(true);
    arrivals[0]();
    await wait;
    expect(names).toEqual(['later/x']);
    show(x);
    expect(drawer.rootsOf(x.part)).toHaveLength(1);
    show(y);
    expect(names).toEqual(['later/x', 'later/y']);
    arrivals[1]();
    await drawer.settled();
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 0 });
  });

  it('promoted wait control: a pending wait follows the replacement, not the displaced spare', async () => {
    const { drawer, names, arrivals, show, wait, done } = releaseLine();
    expect(drawer.loading).toBe(true);
    await Promise.resolve();
    expect(done()).toBe(false);
    show(at('new', 'a', -2));
    expect(names).toEqual(['later/x', 'new/a']);
    await Promise.resolve();
    expect(done()).toBe(false);
    arrivals[1]();
    await wait;
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 0 });
    expect(names).toEqual(['later/x', 'new/a']);
    arrivals[0]();
    await drawer['files'].get('public/models/later/x.glb')!.done;
    expect(names).toEqual(['later/x', 'new/a', 'later/y']);
    arrivals[2]();
    await drawer['files'].get('public/models/later/y.glb')!.done;
  });

  describe('post-Begin models', () => {
    const x = at('later', 'x', -5), y = at('later', 'y', -6);
    const near: Vec3 = [0, 0, 0];
    // A self-contained binary glTF with one named node. Parse and clone it with the real loader;
    // no file, image, network or substitute parser is involved.
    function modelBytes(): ArrayBuffer {
      const json = new TextEncoder().encode(JSON.stringify({
        asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: 'arrived' }],
      }));
      const padded = Math.ceil(json.length / 4) * 4;
      const bytes = new ArrayBuffer(20 + padded);
      const view = new DataView(bytes);
      [0x46546c67, 2, bytes.byteLength, padded, 0x4e4f534a].forEach((value, i) => view.setUint32(i * 4, value, true));
      new Uint8Array(bytes, 20).fill(32).set(json);
      return bytes;
    }

    function line(tier = () => 'rough', set: () => string | null = () => null) {
      const reads: { name: string; arrive(): Promise<void>; fail(reason: string): Promise<void> }[] = [];
      const read = (address: string): Promise<ArrayBuffer> => new Promise((resolve, reject) => {
        const file = PUBLIC_DIR + new URL(address).pathname;
        // Capture this exact load before releasing the reader: a failed spare can be replaced
        // by a foreground read of the same file. The drawer already registered its next wave
        // on done, before this continuation. Observe the cache only; never drive the scheduler.
        const finish = async (release: () => void) => {
          const files: ReadonlyMap<string, { readonly done: Promise<void> }> = drawer['files'];
          const entry = files.get(file);
          if (!entry) throw new Error('No current model read for ' + file);
          const { done } = entry;
          release();
          await done;
        };
        reads.push({
          name: nameOf(address),
          arrive: () => finish(() => resolve(modelBytes())),
          fail: why => finish(() => reject(new Error(why))),
        });
      });
      const drawer = new ModelsDrawer('http://site.test/', read, null, tier, () => null, set);
      const show = (...things: BuiltModel[]) => drawer.show(things, undefined, near);
      show();
      return { drawer, reads, show, names: () => reads.map(entry => entry.name) };
    }

    it('prepares the selected file, not its default, without holding placement or starting a second model wave', async () => {
      const { drawer, reads, show, names } = line();
      const picked = { ...x, files: { rough: 'public/models/later/small.glb' } };
      const seen: [string, string | undefined][] = [];
      let finish!: () => void;
      const late = new Promise<void>((resolve) => { finish = resolve; });
      drawer.askAhead([picked, y], (file, source) => {
        seen.push([file, source.getObjectByName('arrived')?.name]);
        return late;
      });
      expect(seen).toEqual([]);
      expect(names()).toEqual(['later/small']);
      await reads[0].arrive();
      expect(names()).toEqual(['later/small', 'later/y']);
      expect(seen).toEqual([[picked.files.rough, 'arrived']]);
      expect(drawer.rootsOf(x.part)).toEqual([]);
      show(picked);
      await drawer.settled();
      expect(drawer.rootsOf(x.part)).toHaveLength(1);
      show();
      finish();
      await reads[1].fail('a missing spare');
      expect(drawer.rootsOf(x.part)).toEqual([]);
      expect(seen).toHaveLength(1);
      expect(drawer.aheadFailures()).toEqual([{ file: y.file, why: 'a missing spare' }]);
    });

    it('cancels pending preparation at a drawing fault and never starts more from a late arrival', async () => {
      const { drawer, reads, show } = line();
      const signals: AbortSignal[] = [];
      drawer.askAhead([x, y], (_file, _source, signal) => { signals.push(signal); });
      await reads[0].arrive();
      expect(signals.map((s) => s.aborted)).toEqual([false]);
      drawer.stopAhead();
      await reads[1].arrive();
      expect(signals.map((s) => s.aborted)).toEqual([true]);
      show(y);
      expect(drawer.rootsOf(y.part)).toHaveLength(1);
      expect(drawer.aheadFailures()).toEqual([]);
    });

    it('keeps both parsed spares available even if one material helper throws and another rejects', async () => {
      const { drawer, reads, show, names } = line();
      const touched: string[] = [];
      drawer.askAhead([x, y], (file) => {
        touched.push(file);
        if (file === x.file) throw new Error('unusable table');
        return Promise.reject(new Error('unusable sheet'));
      });
      await reads[0].arrive();
      await reads[1].arrive();
      expect(touched).toEqual([x.file, y.file]);
      show(x, y);
      await drawer.settled();
      expect(drawer.describe()).toMatchObject({ named: 2, drawn: 2, loading: 0, failed: [] });
      expect(drawer.aheadFailures()).toEqual([]);
      expect(names()).toEqual(['later/x', 'later/y']);
    });

    it('waits behind all visible waves, runs one spare read, and reuses a parsed model without placing it early', async () => {
      const { drawer, reads, names, show } = line();
      show(...list);
      drawer.askAhead([x, x, y, list[0]]);
      expect(names()).toEqual(['first/a', 'first/b']);
      const wait = drawer.settled();
      await reads[0].arrive();
      expect(names()).toEqual(['first/a', 'first/b']);
      await reads[1].arrive();
      expect(names()).toEqual(['first/a', 'first/b', 'next/a']);
      await reads[2].arrive();
      const visible = ['first/a', 'first/b', 'next/a', 'far/a', 'far/b'];
      expect(names()).toEqual(visible);
      await reads[3].arrive();
      await reads[4].arrive();
      await wait;
      expect(names()).toEqual([...visible, 'later/x']);
      show(...list);
      const before = [drawer.describe(), drawer.fileCounts(), drawer.stillMark, drawer.group.children.length];
      await reads[5].arrive();
      expect(names()).toEqual([...visible, 'later/x', 'later/y']);
      expect([drawer.describe(), drawer.fileCounts(), drawer.stillMark, drawer.group.children.length]).toEqual(before);
      expect(drawer.rootsOf(x.part)).toEqual([]);
      expect(drawer.loading).toBe(false);
      show(x);
      expect(drawer.rootsOf(x.part)[0].getObjectByName('arrived')).toBeDefined();
      expect(drawer.describe()).toMatchObject({ named: 1, drawn: 1, loading: 0, failed: [] });
      await reads[6].arrive();
      drawer.askAhead([x, y]);
      expect(names()).toEqual([...visible, 'later/x', 'later/y']);
    });

    it('starts a newly visible unit alongside a now-visible spare read, keeping foreground waves serial', async () => {
      const { drawer, reads, names, show } = line();
      drawer.askAhead([x, y]);
      show(x, at('far', 'a', -40), at('new', 'a', -2), at('new', 'b', -3));
      expect(names()).toEqual(['later/x', 'new/a', 'new/b']);
      expect(drawer.fileCounts()).toEqual({ files: 4, loading: 4, failed: 0 });
      let done = false;
      const wait = drawer.settled().then(() => { done = true; });
      await reads[1].arrive();
      expect(names()).toHaveLength(3);
      await reads[2].arrive();
      expect(names()).toEqual(['later/x', 'new/a', 'new/b', 'far/a']);
      await reads[3].arrive();
      expect(done).toBe(false);
      expect(drawer.loading).toBe(true);
      expect(names()).toHaveLength(4);
      await reads[0].arrive();
      await wait;
      expect(names()).toEqual(['later/x', 'new/a', 'new/b', 'far/a', 'later/y']);
      expect(drawer.loading).toBe(false);
      await reads[4].arrive();
    });

    it('settles a replacement list without waiting for unrelated spare work or skipping the previous visible wave', async () => {
      const { drawer, reads, names, show } = line();
      drawer.askAhead([x, y]);
      show(at('old', 'a', -7));
      show(at('new', 'a', -2));
      let done = false;
      const wait = drawer.settled().then(() => { done = true; });
      expect(names()).toEqual(['later/x', 'old/a']);
      expect(done).toBe(false);
      await reads[1].arrive();
      expect(names()).toEqual(['later/x', 'old/a', 'new/a']);
      expect(done).toBe(false);
      await reads[2].arrive();
      await wait;
      expect(done).toBe(true);
      expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 0 });
      await reads[0].arrive();
      expect(names()).toEqual(['later/x', 'old/a', 'new/a', 'later/y']);
      await reads[3].arrive();
    });

    it('records a speculative failure, advances once, and gives later demand its own chance', async () => {
      const { drawer, reads, names, show } = line();
      drawer.askAhead([x, y]);
      await reads[0].fail('spare refused');
      expect(names()).toEqual(['later/x', 'later/y']);
      expect(drawer.aheadFailures()).toEqual([{ file: x.file, why: 'spare refused' }]);
      expect(drawer.describe().failed).toEqual([]);
      show();
      drawer.askAhead([x]);
      expect(names()).toHaveLength(2);
      show(x);
      show(x);
      expect(names()).toEqual(['later/x', 'later/y', 'later/x']);
      await reads[2].arrive();
      await drawer.settled();
      show(x);
      expect(drawer.describe()).toMatchObject({ drawn: 1, failed: [], loading: 0 });
      await reads[1].arrive();
      expect(names()).toHaveLength(3);
    });

    it('retries a promoted spare failure as demand once and does not hide the demand failure', async () => {
      const { drawer, reads, names, show } = line();
      drawer.askAhead([x]);
      show(x);
      let done = false;
      const wait = drawer.settled().then(() => { done = true; });
      await reads[0].fail('speculative');
      expect(names()).toEqual(['later/x', 'later/x']);
      expect(done).toBe(false);
      expect(drawer.loading).toBe(true);
      await reads[1].fail('visible');
      await wait;
      show(x);
      drawer.askAhead([x]);
      expect(drawer.describe().failed).toEqual([{ file: x.file, why: 'visible' }]);
      expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 1 });
      expect(names()).toHaveLength(2);
    });

    it('never retries or relabels a file requested by the visible list first', async () => {
      const { drawer, reads, names, show } = line();
      show(x);
      drawer.askAhead([x, y]);
      await reads[0].fail('foreground');
      expect(names()).toEqual(['later/x', 'later/y']);
      show(x);
      expect(drawer.aheadFailures()).toEqual([]);
      expect(drawer.describe().failed).toEqual([{ file: x.file, why: 'foreground' }]);
      await reads[1].arrive();
      expect(names()).toHaveLength(2);
    });

    it('resolves each queued file at the current set, tier or default and shares only the matching path', async () => {
      let tier = 'rough', set: string | null = null;
      const { drawer, reads, names, show } = line(() => tier, () => set);
      const variants = { ...y, files: { rough: at('rough', 'y', 0).file, session: at('session', 'y', 0).file } };
      drawer.askAhead([x, variants]);
      set = 'session';
      await reads[0].arrive();
      expect(names()).toEqual(['later/x', 'session/y']);
      await reads[1].arrive();
      show(variants);
      expect(drawer.describe().drawn).toBe(1);
      set = null;
      show(variants);
      expect(names()).toEqual(['later/x', 'session/y', 'rough/y']);
      await reads[2].arrive();
      await drawer.settled();
      tier = 'preview';
      show(variants);
      expect(names()).toEqual(['later/x', 'session/y', 'rough/y', 'later/y']);
      await reads[3].arrive();
      await drawer.settled();
      show(variants);
      expect(drawer.describe().drawn).toBe(1);
    });

    it('takes no spare work on a helper or without a viewpoint', async () => {
      for (const waves of [false, true]) {
        const helper = reader();
        const drawer = new ModelsDrawer('http://site.test/', helper.read, null, null, waves ? () => null : null);
        drawer.show([], undefined, waves ? null : near);
        drawer.askAhead([x, y]);
        await drawer.settled();
        expect(helper.names()).toEqual([]);
      }
    });
  });

  it('asks for the nearest unit first, and for the next one only once nothing it asked for is still on its way', async () => {
    const { ModelsDrawer } = await import('./models.ts');
    const { asked, read, names } = reader();
    const drawer = new ModelsDrawer('http://site.test/', read, null, null, () => null);
    drawer.show(list, undefined, [0, 0, 0]);
    // The unit the walker stands in, each of its files once, in the list's order; nothing of the others yet.
    expect(names()).toEqual(['first/a', 'first/b']);
    expect(drawer.loading).toBe(true);
    expect(drawer.describe().loading).toBe(5);
    // Laid again while they are on their way: nothing more is asked for.
    drawer.show(list, undefined, [0, 0, 0]);
    asked[0].come();
    await soon();
    expect(names()).toEqual(['first/a', 'first/b']);
    asked[1].come();
    await expect.poll(names).toEqual(['first/a', 'first/b', 'next/a']);
    asked[2].come();
    await expect.poll(names).toEqual(['first/a', 'first/b', 'next/a', 'far/a', 'far/b']);
    asked[3].come();
    asked[4].come();
    await drawer.settled();
    expect(names()).toHaveLength(5);
    // The bytes were no model: each file is told as failed, none is still on its way, and none was asked for twice.
    expect(drawer.loading).toBe(false);
    expect(drawer.describe().failed.map((file) => file.file).sort()).toEqual([...new Set(list.map((thing) => thing.file))].sort());
  });

  it('asks by where the walker stands at the time: a unit the walker has come near goes before one that was nearer at the start', async () => {
    const { ModelsDrawer } = await import('./models.ts');
    const { asked, read, names } = reader();
    const drawer = new ModelsDrawer('http://site.test/', read, null, null, () => null);
    drawer.show(list, undefined, [0, 0, 0]);
    // The walker is set down at the far end while the first unit is on its way.
    drawer.show(list, undefined, [0, 0, -38]);
    asked[0].come();
    asked[1].come();
    await expect.poll(names).toEqual(['first/a', 'first/b', 'far/a', 'far/b']);
  });

  it('waits, for one who waits for every file, a unit at a time in that order, to the last file', async () => {
    const { ModelsDrawer } = await import('./models.ts');
    const { asked, read, names } = reader();
    const drawer = new ModelsDrawer('http://site.test/', read, null, null, () => null);
    drawer.show(list, undefined, [0, 0, 0]);
    let done = false;
    const all = drawer.settled().then(() => { done = true; });
    for (let i = 0; i < 5; i++) {
      await expect.poll(() => asked.length).toBeGreaterThan(i);
      expect(done).toBe(false);
      asked[i].come();
    }
    await all;
    expect(names()).toEqual(['first/a', 'first/b', 'next/a', 'far/a', 'far/b']);
  });

  it('takes a unit\'s distance from the page where the page knows the unit\'s place, and from its things where it does not', async () => {
    const { ModelsDrawer } = await import('./models.ts');
    const { distanceToBox } = await import('./view-camera.ts');
    // Every thing at the origin, as a unit's file may carry its own places: the boxes alone tell the order.
    const flat = [at('far', 'a', 0), at('next', 'a', 0), at('first', 'a', 0), at('carried', 'a', -19.5)];
    const boxes: Record<string, { min: number[]; max: number[] }> = { far: { min: [-1, 0, -50], max: [1, 3, -40] }, next: { min: [-1, 0, -30], max: [1, 3, -22] }, first: { min: [-1, 0, -22], max: [1, 3, -18] } };
    const { asked, read, names } = reader();
    const drawer = new ModelsDrawer('http://site.test/', read, null, null, (unit, from) => (Object.hasOwn(boxes, unit) ? distanceToBox(from, boxes[unit]) : null));
    // The walker stands in the box of `first` (0 m); `carried` has no box and its thing is 0.5 m off; `next` is 2 m off, `far` 20 m.
    drawer.show(flat, undefined, [0, 0, -20]);
    for (let i = 0; i < 4; i++) {
      await expect.poll(() => asked.length).toBe(i + 1);
      asked[i].come();
    }
    await drawer.settled();
    expect(names()).toEqual(['first/a', 'carried/a', 'next/a', 'far/a']);
    expect(distanceToBox([0, 0, -20], boxes.first)).toBe(0);
    expect(distanceToBox([0, 0, -20], boxes.next)).toBe(2);
    expect(distanceToBox([3, 5, -20], boxes.next)).toBeCloseTo(Math.hypot(2, 2, 2), 12);
  });

  it('asks for every file as the list is laid where the page is a helper\'s, or where no place is told', async () => {
    const { ModelsDrawer } = await import('./models.ts');
    const helper = reader();
    new ModelsDrawer('http://site.test/', helper.read).show(list, undefined, [0, 0, 0]);
    expect(helper.names()).toEqual(['far/a', 'far/b', 'first/a', 'first/b', 'next/a']);
    const placeless = reader();
    const drawer = new ModelsDrawer('http://site.test/', placeless.read, null, null, () => null);
    drawer.show(list, undefined);
    expect(placeless.names()).toEqual(['far/a', 'far/b', 'first/a', 'first/b', 'next/a']);
    for (const file of placeless.asked) file.come();
    await drawer.settled();
    expect(drawer.loading).toBe(false);
  });
});

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as THREE from 'three';
import type { BuiltModel, Vec3 } from './draw.ts';
import { ModelsDrawer } from './models.ts';

it('turns the real two journal files without moving or damaging the shared paper', async () => {
  const root = resolve(__dirname, '../..');
  const layout = JSON.parse(readFileSync(resolve(root, 'world/layout.json'), 'utf8'));
  const area = layout.areas.find((a: { unit: string }) => a.unit === 'sideroom');
  const centre: Vec3 = area.solids.find((s: { name: string }) => s.name === 'Journal on the raised slab').centre;
  const { yawDeg, bowRad, inkColour, leafGapM, inkLiftM, doorScale } = JSON.parse(readFileSync(resolve(root, 'config/showcase.json'), 'utf8')).hands.build.journal;
  const part = 'sideroom.journal-on-the-raised-slab', file = 'public/models/sideroom/journal-on-the-raised-slab.glb';
  const book: BuiltModel = { is: 'model', part, unit: 'sideroom', standIn: false, pose: { p: [0, 0, 0], q: [0, 0, 0, 1] },
    file, files: { rough: file.replace('sideroom/', 'sideroom/rough/') } };
  let tier = 'film', reads = 0;
  const drawer = new ModelsDrawer('http://site.test/', async (address) => {
    reads++;
    return new Uint8Array(readFileSync(resolve(root, 'public', new URL(address).pathname.slice(1)))).buffer;
  }, null, () => tier);
  const show = (turn01?: number) => drawer.show([turn01 === undefined ? book :
    { ...book, folio: { centre, yawDeg, bowRad, inkColour, turn01, leafGapM, inkLiftM, doorScale } }], undefined);
  const one = () => {
    const roots = drawer.rootsOf(part);
    expect(roots).toHaveLength(1);
    return roots[0];
  };
  const paper = () => one().getObjectsByProperty('isMesh', true).find((o) => String(o.userData.name).endsWith('journal-paper')) as THREE.Mesh;
  const mesh = (name: string) => one().getObjectByName(name) as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  for (tier of ['film', 'rough']) {
    show();
    await drawer.settled();
    show();
    const original = paper().geometry;
    const count = original.index!.count;
    expect(count).toBe(tier === 'film' ? 65460 : 2166);
    expect(one().getObjectByName('folio')).toBeUndefined();
    show(0);
    const held = one(), leaf = mesh('turning-leaf'), last = mesh('last-page'), drawing = mesh('drawing');
    const palm = mesh('stop-palm'), idol = mesh('idol');
    expect(leaf.material).toBe(paper().material);
    expect(last.material).toBe(leaf.material);
    expect(original.index!.count).toBe(count);
    expect(count - paper().geometry.index!.count).toBe(tier === 'film' ? 1350 : 1098);
    expect(drawing.geometry.getAttribute('position').count).toBeGreaterThanOrEqual(count - paper().geometry.index!.count);
    const points = (o: THREE.Mesh) => Array.from(o.geometry.getAttribute('position').array);
    const front = points(leaf), ink = points(drawing);
    // Both old groups now share a centre. Find all six bands, including the
    // four square keyways on the smallest, and reject the former side-by-side marks.
    const rings: number[] = [], keys = new Set<string>();
    for (let i = 0; i < ink.length; i += 3) {
      if (ink[i + 2] < 0) continue;
      const x = ink[i] * 1000 - 103.35, z = ink[i + 2] * 1000 - 54;
      const r = Math.hypot(x, z);
      rings.push(r);
      if (Math.abs(r - 10) < 0.15 && Math.min(Math.abs(x), Math.abs(z)) < 1.7) {
        keys.add(Math.abs(x) > Math.abs(z) ? (x < 0 ? 'W' : 'E') : (z < 0 ? 'N' : 'S'));
      }
    }
    expect(keys.size).toBe(4);
    expect(Math.max(...rings)).toBeCloseTo(53.08, 2);
    for (const mm of [1300, 1015, 830, 425, 285, 205]) {
      const outer = (mm + (mm > 425 ? 27 : 10)) / 25;
      expect(rings.some((v) => Math.abs(v - outer) < 0.01)).toBe(true);
    }
    expect(leaf.geometry.boundingBox!.min.x).toBeCloseTo(0, 6);
    expect(leaf.geometry.boundingBox!.max.x).toBeCloseTo(0.186, 6);
    expect(leaf.geometry.boundingBox!.max.y).toBeLessThan(0.08);
    const high = [centre[0], centre[1] + 0.2, centre[2]];
    expect(drawer.beyond(high, 0.05)).toContain(held);
    // Probe in the book frame, not the screen. The leaf covers both marks until turned.
    const firstHit = (down: number, up = false) => {
      const frame = mesh('turning-leaf').parent!.matrixWorld;
      const origin = new THREE.Vector3(0.108, up ? -0.2 : 0.35, down).applyMatrix4(frame);
      const ray = new THREE.Raycaster(origin, new THREE.Vector3(0, up ? 1 : -1, 0).transformDirection(frame));
      return ray.intersectObjects(['stop-palm', 'idol', 'turning-leaf', 'last-page'].map(mesh), false)[0]?.object.name;
    };
    expect(firstHit(-0.05)).toBe('turning-leaf');
    expect(firstHit(0.061)).toBe('turning-leaf');
    drawer.takeMoved();
    show(0.5);
    expect(one()).toBe(held);
    const middle = points(leaf), midInk = points(drawing);
    expect(middle).not.toEqual(front);
    expect(midInk).not.toEqual(ink);
    expect(leaf.geometry.boundingBox!.max.y).toBeGreaterThan(0.19);
    expect(drawer.beyond(high, 0.05)).toEqual([]);
    expect(drawer.movers(() => false)).toContain(held);
    const moved = drawer.takeMoved();
    expect(moved).toHaveLength(2);
    const [a, b, c, radius] = moved[1];
    const ball = new THREE.Sphere(new THREE.Vector3(a, b, c), radius + 1e-6);
    for (const o of [leaf, drawing]) {
      const p = o.geometry.getAttribute('position');
      let inside = true;
      for (let i = 0; i < p.count; i++) inside &&= ball.containsPoint(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
      expect(inside).toBe(true);
    }
    show(0.5);
    expect(drawer.takeMoved()).toEqual([]);
    show(1);
    expect(leaf.geometry.boundingBox!.max.x).toBeCloseTo(0, 6);
    expect(leaf.geometry.boundingBox!.min.x).toBeCloseTo(-0.186, 6);
    expect(firstHit(-0.05)).toBe('stop-palm');
    expect(firstHit(0.061)).toBe('idol');
    expect(firstHit(0.061, true)).toBe('last-page');
    for (const mark of [palm, idol, drawing]) expect(mark.material.side).toBe(THREE.FrontSide);
    expect(drawing.geometry.getAttribute('normal').getY(0)).toBeLessThan(0);
    expect(palm.geometry.getAttribute('normal').getY(0)).toBeCloseTo(1);
    expect(idol.geometry.getAttribute('normal').getY(0)).toBeCloseTo(1);
    drawer.dress(() => [1, 1, 1]);
    expect(palm.material).toBe(leaf.material);
    drawer.dress(null);
    expect(palm.material.side).toBe(THREE.FrontSide);
    show(0.5);
    expect(points(leaf)).toEqual(middle);
    expect(points(drawing)).toEqual(midInk);
    show(0);
    expect(points(leaf)).toEqual(front);
    expect(points(drawing)).toEqual(ink);
    let freed = 0, shared = 0;
    for (const o of [leaf.geometry, last.geometry, palm.geometry, idol.geometry, drawing.geometry, paper().geometry]) o.addEventListener('dispose', () => { freed++; });
    palm.material.addEventListener('dispose', () => { freed++; });
    original.addEventListener('dispose', () => { shared++; });
    leaf.material.addEventListener('dispose', () => { shared++; });
    show();
    expect(freed).toBe(7);
    expect(shared).toBe(0);
    expect(one().getObjectByName('folio')).toBeUndefined();
    expect(paper().geometry).toBe(original);
    expect(original.index!.count).toBe(count);
    show(1);
    expect(firstHit(0.061)).toBe('idol');
  }
  drawer.show([], undefined);
  expect(drawer.rootsOf(part)).toEqual([]);
  expect(reads).toBe(2);
});

describe('Boardwalk curtain: keep the whole mesh only while a partial cut still blocks', () => {
  // Valid glTF 2 GLB: one shared non-indexed triangle, no URI, images or renderer.
  const glb = (names: string[]): ArrayBuffer => {
    const json = new TextEncoder().encode(JSON.stringify({
      asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: names.map((_, i) => i) }],
      nodes: names.map((name) => ({ name, mesh: 0 })), meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
      buffers: [{ byteLength: 36 }], bufferViews: [{ buffer: 0, byteLength: 36, target: 34962 }],
      accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0], max: [1, 1, 0] }],
    }));
    const size = Math.ceil(json.length / 4) * 4;
    const bytes = new ArrayBuffer(28 + size + 36), view = new DataView(bytes);
    const word = (at: number, value: number) => view.setUint32(at, value, true);
    word(0, 0x46546c67); word(4, 2); word(8, bytes.byteLength);
    word(12, size); word(16, 0x4e4f534a);
    new Uint8Array(bytes, 20, size).fill(0x20).set(json);
    word(20 + size, 36); word(24 + size, 0x004e4942);
    [0, 0, 0, 1, 0, 0, 0, 1, 0].forEach((v, i) => view.setFloat32(28 + size + 4 * i, v, true));
    return bytes;
  };
  const stem = 'vine-curtain-across-the-boardwalk', part = 'boardwalk.' + stem;
  const path = 'models/boardwalk/' + stem, base = 'http://site.test/';
  const reads = [base + path + '.whole.glb', base + path + '.cut.glb'];
  const cut = PUBLIC_DIR + '/' + path + '.cut.glb';
  const whole: BuiltModel = {
    is: 'model', unit: 'boardwalk', part, piece: 'whole', standIn: false,
    file: PUBLIC_DIR + '/' + path + '.whole.glb', pose: { p: [0, 0, 0], q: [0, 0, 0, 1] },
  };
  const nodes = ['hang-00', 'hang-01'];
  const pieces = (blocked: boolean, x = 0) => {
    const list = nodes.map((node, i): BuiltModel => ({
      ...whole, piece: 'cut:' + node, node, file: cut, pose: { p: [x + i, 0, 0], q: [0, 0, 0, 1] },
    }));
    // Structural assignment: only one request carries the new field, even against the old type.
    const tagged = { ...list[0], keepPieceWhileLoading: 'whole' };
    if (blocked) list[0] = tagged;
    return list;
  };
  const start = async () => {
    const asked: string[] = [];
    let deliver!: (bytes: ArrayBuffer) => void;
    const pending = new Promise<ArrayBuffer>((resolve) => { deliver = resolve; });
    const drawer = new ModelsDrawer(base, async (address) => {
      asked.push(address);
      if (address === reads[0]) return glb(['intact']);
      if (address === reads[1]) return pending;
      throw new Error('Unexpected model address: ' + address);
    }, null, null, () => null);
    // A distance callback plus the eye select the live nearest-unit queue.
    const show = (list: BuiltModel[]) => drawer.show(list, undefined, [0, 1, 2]);
    const visible = () => {
      const names: string[] = [];
      drawer.group.traverseVisible((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.isMesh && mesh.geometry.getAttribute('position').count >= 3 &&
            [mesh.material].flat().some((m) => m.visible && m.opacity > 0)) names.push(String(mesh.userData.name ?? mesh.name));
      });
      return names.sort();
    };
    show([whole]);
    await drawer.settled();
    show([whole]);
    expect(visible()).toEqual(['intact']);
    expect(asked).toEqual([reads[0]]);
    show(pieces(true));
    // Start waiting while the file is still named. After reset/removal settled() alone could miss it.
    const arrival = drawer.settled();
    const release = async (bytes = glb(nodes)) => { deliver(bytes); await arrival; };
    return { drawer, show, visible, asked, release };
  };

  it('keeps exactly the intact curtain for two pending shows, then uses the latest poses and resets', async () => {
    const { drawer, show, visible, asked, release } = await start();
    const snapshot = () => ({ meshes: visible(), files: drawer.fileCounts(), status: drawer.describe(), reads: asked.slice() });
    const first = snapshot();
    show(pieces(true, 2));
    const second = snapshot();
    await release();
    show(pieces(true, 4));
    expect(visible()).toEqual(nodes);
    expect(drawer.rootsOf(part).map((r) => [r.userData.piece, r.position.x]).sort()).toEqual([['cut:hang-00', 4], ['cut:hang-01', 5]]);
    expect(drawer.describe()).toMatchObject({ named: 2, drawn: 2, loading: 0, failed: [] });
    show([whole]);
    expect(visible()).toEqual(['intact']);
    expect(drawer.rootsOf(part).map((r) => r.userData.piece)).toEqual(['whole']);
    show([]);
    expect(drawer.rootsOf(part)).toEqual([]);
    expect(visible()).toEqual([]);
    expect(asked).toEqual(reads);
    for (const s of [first, second]) {
      expect(s.files).toEqual({ files: 1, loading: 1, failed: 0 });
      expect(s.status).toMatchObject({ named: 2, drawn: 0, loading: 1, failed: [] });
      expect(s.reads).toEqual(reads);
      expect(s.meshes).toEqual(['intact']);
    }
  });

  it.each(['opened', 'removed', 'reset'])('does not resurrect a stale fallback after %s while pending', async (action) => {
    const { drawer, show, visible, asked, release } = await start();
    const before = visible();
    const next = action === 'opened' ? pieces(false) : action === 'reset' ? [whole] : [];
    const untilArrival = action === 'reset' ? ['intact'] : [];
    show(next);
    const immediately = visible();
    const counts = drawer.fileCounts();
    await release();
    expect(visible()).toEqual(untilArrival);
    show(next);
    expect(visible()).toEqual(action === 'opened' ? nodes : untilArrival);
    expect(drawer.describe().failed).toEqual([]);
    expect(counts).toEqual({ files: action === 'removed' ? 0 : 1, loading: action === 'opened' ? 1 : 0, failed: 0 });
    expect(asked).toEqual(reads);
    expect(immediately).toEqual(untilArrival);
    expect(before).toEqual(['intact']);
  });

  it('reports one invalid cut file in both states; opening removes the intact fallback', async () => {
    const { drawer, show, visible, asked, release } = await start();
    await release(new ArrayBuffer(0));
    for (const blocked of [true, false]) {
      show(pieces(blocked));
      expect(drawer.fileCounts()).toEqual({ files: 1, loading: 0, failed: 1 });
      expect(drawer.describe()).toMatchObject({ named: 2, drawn: 0, loading: 0, failed: [{ file: cut, why: expect.stringMatching(/.+/) }] });
      expect(visible()).toEqual(blocked ? ['intact'] : []);
      expect(asked).toEqual(reads);
    }
  });

  it('ranks the same curtain once across an unasked wave, a pending cut and the handoff', async () => {
    const { rankOf } = await import('./draw-order.ts');
    const post: BuiltModel = { ...whole, part: 'boardwalk.post', file: PUBLIC_DIR + '/models/boardwalk/post.glb' };
    const busy: BuiltModel = { ...whole, unit: 'other', part: 'other.wave', file: PUBLIC_DIR + '/models/other/wave.glb' };
    const postUrl = base + 'models/boardwalk/post.glb', waveUrl = base + 'models/other/wave.glb';
    const asked: string[] = [];
    let endWave!: () => void, requested!: () => void, release!: () => void;
    const wave = new Promise<void>((resolve) => { endWave = resolve; });
    const cutAsked = new Promise<void>((resolve) => { requested = resolve; });
    const cutBytes = new Promise<void>((resolve) => { release = resolve; });
    const drawer = new ModelsDrawer(base, async (url) => {
      asked.push(url);
      if (url === reads[0]) return glb(['intact']);
      if (url === postUrl) return glb(['post']);
      if (url === waveUrl) { await wave; return glb(['wave']); }
      if (url === reads[1]) { requested(); await cutBytes; return glb(nodes); }
      throw new Error('Unexpected address: ' + url);
    }, null, null, () => null);
    const show = (list: BuiltModel[]) => drawer.show(list, undefined, [0, 1, 2]);
    const tagged = pieces(true);
    show([whole, post]);
    await drawer.settled();
    show([whole, post, busy]);
    const root = drawer.rootsOf(part)[0], intact = root.getObjectByName('intact')!;
    const pole = drawer.rootsOf(post.part)[0].getObjectByName('post')!;
    const ranked = (shape: object, index: number, material = index) =>
      expect(rankOf(shape)).toMatchObject({ shape: index, material });
    const retained = (index: number) => {
      expect(root.parent).toBe(drawer.group);
      expect(drawer.group.getObjectByName('intact')).toBe(intact);
      expect(drawer.rootsOf(part)).toHaveLength(1);
      ranked(intact, index);
    };
    try {
      retained(0);
      ranked(pole, 1);
      // Removing the earlier unit from the list does not finish its outstanding read.
      show([post, ...tagged]);
      expect(asked).toEqual([reads[0], postUrl, waveUrl]);
      expect(drawer.fileCounts()).toEqual({ files: 2, loading: 1, failed: 0 });
      retained(1);
      ranked(pole, 0);
      endWave();
      await cutAsked;
      show([...tagged, post]);
      expect(asked).toEqual([reads[0], postUrl, waveUrl, reads[1]]);
      expect(drawer.fileCounts()).toEqual({ files: 2, loading: 1, failed: 0 });
      retained(0);
      ranked(pole, 1);
      // The other part's piece also says 'whole'. It must not be kept by this tag.
      show(tagged);
      retained(0);
      expect(drawer.rootsOf(post.part)).toEqual([]);
      expect(rankOf(pole)).toBeUndefined();
    } finally {
      endWave();
      release();
    }
    await drawer.settled();
    show(tagged);
    expect(root.parent).toBeNull();
    expect(rankOf(intact)).toBeUndefined();
    expect(drawer.describe()).toMatchObject({ named: 2, drawn: 2, loading: 0, failed: [] });
    const shapes = nodes.map((name) => drawer.group.getObjectByName(name)!);
    shapes.forEach((shape, i) => ranked(shape, i, 0)); // both nodes share the GLB mesh material
    show([]);
    for (const shape of shapes) expect(rankOf(shape)).toBeUndefined();
    expect(asked).toEqual([reads[0], postUrl, waveUrl, reads[1]]);
  });
});
