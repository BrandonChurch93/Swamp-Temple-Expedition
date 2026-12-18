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
