import { expect, it } from 'vitest';
import { Mesh } from 'three';
import { NO_TURN, type BuiltModel, type Pose } from './draw.ts';
import { ModelsDrawer } from './models.ts';

// Embedded BIN chunk: no external resources or browser file loader.
const corners = [0, 0, 0, -1, -1, 0, 1, -1, 0];
function triangle(): ArrayBuffer {
  const bin = new Float32Array(corners);
  const json = JSON.stringify({
    asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [-1, -1, 0], max: [1, 0, 0] }],
    bufferViews: [{ buffer: 0, byteLength: bin.byteLength }], buffers: [{ byteLength: bin.byteLength }],
  });
  const size = Math.ceil(json.length / 4) * 4;
  const glb = new ArrayBuffer(28 + size + bin.byteLength);
  new Uint32Array(glb, 0, 5).set([0x46546c67, 2, glb.byteLength, size, 0x4e4f534a]);
  new Uint8Array(glb, 20, size).set(new TextEncoder().encode(json.padEnd(size)));
  new Uint32Array(glb, 20 + size, 2).set([bin.byteLength, 0x004e4942]);
  new Float32Array(glb, 28 + size).set(bin);
  return glb;
}

const pose: Pose = { p: [0, 0, 0], q: NO_TURN };
const sheet = (part: string): BuiltModel => ({
  is: 'model', part, unit: 'temple', piece: 'whole', standIn: false, pose, file: 'public/vine.glb',
  failedStandIn: {
    is: 'standin', standIn: true, part, unit: 'temple', piece: 'whole', pose,
    shape: { kind: 'box', size: [2, 2, 1] },
  },
});
const twin = sheet('twin');
const whole: BuiltModel = { ...sheet('vine'), yieldsToCarry: true };
const hand: BuiltModel = {
  is: 'model', part: 'hand', unit: 'walker', standIn: false, pose, file: 'public/hand.glb',
  carryPress: [{ at: [0, 0, 0.5], radiusM: 0.5 }],
};

it.each([true, false])('presses from a failed file and releases the retained whole (hand first: %s)', async first => {
  const drawer = new ModelsDrawer('https://test.invalid/', async address => {
    if (address.endsWith('/vine.glb')) return triangle();
    throw new Error('missing');
  });
  const mesh = (part: string) => {
    const shape = drawer.rootsOf(part)[0]?.getObjectByProperty('isMesh', true);
    if (!(shape instanceof Mesh)) throw new Error(`Missing mesh: ${part}`);
    return shape;
  };
  const pressed = first ? [hand, whole, twin] : [whole, twin, hand];
  drawer.show(pressed, undefined);
  await drawer.settled();
  expect(drawer.describe().failed).toEqual([{ file: hand.file, why: 'missing' }]);
  drawer.show([whole, twin], undefined);
  const vine = mesh('vine');
  const rest = mesh('twin').geometry;
  expect(vine.geometry).toBe(rest);
  drawer.takeMoved();

  drawer.show(pressed, undefined);
  expect(vine.geometry).not.toBe(rest);
  expect(vine.geometry.getAttribute('position').getZ(0)).toBeLessThan(0);
  expect(mesh('twin').geometry).toBe(rest);
  expect(Array.from(rest.getAttribute('position').array)).toEqual(corners);
  const movement = drawer.takeMoved();
  expect(movement).toHaveLength(2);
  expect(movement[1]).not.toEqual(movement[0]);
  drawer.show([...pressed].reverse(), undefined);
  expect(drawer.takeMoved()).toEqual([]);

  drawer.show([whole, twin], undefined);
  expect(vine.geometry).toBe(rest);
  expect(drawer.takeMoved()).toEqual([...movement].reverse());

  drawer.show(pressed, undefined);
  expect(drawer.takeMoved()).toEqual(movement);
  const cut: BuiltModel = {
    is: 'model', part: 'vine', unit: 'temple', standIn: false, pose,
    piece: 'cut', file: 'public/cut.glb', keepPieceWhileLoading: 'whole',
  };
  drawer.show([cut, twin, hand], undefined);
  expect(mesh('vine')).toBe(vine);
  expect(vine.geometry).toBe(rest);
  expect(drawer.takeMoved()).toEqual([...movement].reverse());
  await drawer.settled();
  drawer.show([cut, twin, hand], undefined);
  expect(drawer.describe().failed).toContainEqual({ file: cut.file, why: 'missing' });
  expect(mesh('vine')).toBe(vine);
  expect(vine.geometry).toBe(rest);
  expect(drawer.takeMoved()).toEqual([]);
});

it('releases while the cut loads, replaces the whole and can return to the same pressed pose', async () => {
  const drawer = new ModelsDrawer('https://test.invalid/', async () => triangle());
  const cut: BuiltModel = {
    is: 'model', part: 'vine', unit: 'temple', standIn: false, pose,
    piece: 'cut', file: 'public/cut.glb', keepPieceWhileLoading: 'whole',
  };
  const current = () => {
    const roots = drawer.rootsOf('vine');
    expect(roots).toHaveLength(1);
    const shape = roots[0].getObjectByProperty('isMesh', true);
    if (!(shape instanceof Mesh)) throw new Error('Missing vine mesh');
    return shape;
  };
  const both = [whole, hand];
  drawer.show(both, undefined);
  await drawer.settled();
  drawer.show(both, undefined);
  const old = current();
  const bent = Array.from(old.geometry.getAttribute('position').array);
  expect(bent).not.toEqual(corners);
  let releases = 0;
  old.geometry.addEventListener('dispose', () => { releases += 1; });
  drawer.show([cut, hand], undefined);
  expect(current()).toBe(old);
  expect(Array.from(old.geometry.getAttribute('position').array)).toEqual(corners);
  expect(releases).toBe(1);
  await drawer.settled();
  drawer.show([cut, hand], undefined);
  expect(current()).not.toBe(old);
  expect(Array.from(current().geometry.getAttribute('position').array)).toEqual(corners);
  expect(drawer.describe().failed).toEqual([]);
  drawer.show(both, undefined);
  expect(Array.from(current().geometry.getAttribute('position').array)).toEqual(bent);
  expect(releases).toBe(1);
  drawer.show([], undefined);
  expect(drawer.rootsOf('vine')).toEqual([]);
});

it('restores the same placement when a sideways contact leaves and reports the x bounds', async () => {
  const drawer = new ModelsDrawer('https://test.invalid/', async () => triangle());
  const standing: BuiltModel = {
    ...whole, yieldsToCarry: 'left',
    failedStandIn: { ...whole.failedStandIn!, shape: { kind: 'box', size: [2, 6, 1] } },
  };
  // Keep the source loaded and present throughout so only the bent shape changes the bounds.
  const idle: BuiltModel = { ...hand, file: standing.file, carryPress: [] };
  const pressing = { ...idle, carryPress: hand.carryPress! };
  drawer.show([idle, standing, twin], undefined);
  await drawer.settled();
  drawer.show([idle, standing, twin], undefined);
  const mesh = drawer.rootsOf(standing.part)[0]?.getObjectByProperty('isMesh', true);
  if (!(mesh instanceof Mesh)) throw new Error('Missing whole');
  const rest = mesh.geometry;
  drawer.takeMoved();
  drawer.show([pressing, standing, twin], undefined);
  const bounds = drawer.takeMoved();
  expect(bounds).toHaveLength(2);
  const p = mesh.geometry.getAttribute('position');
  expect(p.getX(2)).toBeLessThan(1);
  expect(p.getZ(2)).toBe(0);
  expect(p.getX(1)).toBe(-1);
  expect(Array.from(rest.getAttribute('position').array)).toEqual(corners);
  drawer.show([idle, standing, twin], undefined);
  expect(mesh.geometry).toBe(rest);
  expect(drawer.takeMoved()).toEqual([...bounds].reverse());
  const cut: BuiltModel = { ...sheet('vine'), piece: 'cut' };
  delete cut.failedStandIn;
  drawer.show([pressing, cut, twin], undefined);
  const replacement = drawer.rootsOf(cut.part)[0]?.getObjectByProperty('isMesh', true);
  if (!(replacement instanceof Mesh)) throw new Error('Missing cut');
  expect(replacement.geometry).toBe(rest);
  expect(Array.from(replacement.geometry.getAttribute('position').array)).toEqual(corners);
  drawer.show([], undefined);
});
