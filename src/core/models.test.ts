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
