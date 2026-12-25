import { BufferGeometry, Float32BufferAttribute, Group, Mesh, SkinnedMesh } from 'three';
import { expect, it } from 'vitest';
import { carryBox, faultsOf, NO_TURN, validPress, type BuiltModel, type StandIn } from './draw.ts';
import { carrySpheres, VinePress } from './vine-press.ts';

const box: StandIn = {
  is: 'standin', part: 'vine', unit: 'gate', standIn: true,
  pose: { p: [0, 0, -1.5], q: NO_TURN }, shape: { kind: 'box', size: [12, 12, 3] },
};
const vine: BuiltModel = {
  is: 'model', part: box.part, unit: box.unit, standIn: false, file: 'public/vine.glb',
  pose: { p: [0, 0, 0], q: NO_TURN }, yieldsToCarry: true, failedStandIn: box,
};
type Contact = NonNullable<BuiltModel['carryPress']>[number];
// Front face z=0, radius 1, lead 3/32. Default penetration is 3 metres.
function hit(x = 0, depth = 3, y = 0): Contact {
  return { at: [x, y, 1 + 3 / 32 - depth], radiusM: 1 };
}

function piece(...xyz: number[]) {
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(xyz, 3));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return new Mesh(g);
}

function frame(g: BufferGeometry) {
  return ['position', 'normal', 'tangent'].map(name => Array.from(g.getAttribute(name).array));
}

it('clones only at first displacement, updates bounds and restarts each bend from the shared file', () => {
  // x=4.25 is halfway down the lateral falloff: weight 1/2 and displacement slope -1.
  const mesh = piece(0, 0, -3, 4.25, 0, 0);
  const rest = mesh.geometry;
  rest.setAttribute('normal', new Float32BufferAttribute([0, 0, 1, 0, 0, 1], 3));
  rest.setAttribute('tangent', new Float32BufferAttribute([1, 0, 0, 1, 1, 0, 0, -1], 4));
  const sibling = new Mesh(rest);
  const original = frame(rest);
  const press = new VinePress([mesh]);
  expect(press.apply(vine, [hit(0, 0)])).toBe('');
  expect(mesh.geometry).toBe(rest);
  const key = press.apply(vine, [hit()]);
  expect(key).not.toBe('');
  const copy = mesh.geometry;
  expect(copy).not.toBe(rest);
  const a = Math.fround(Math.SQRT1_2);
  const bent = [[0, 0, -4.5, 4.25, 0, -1.5], [0, 0, 1, -a, 0, a], [1, 0, 0, 1, a, 0, a, -1]];
  expect(frame(copy)).toEqual(bent);
  expect(copy.boundingBox?.min.toArray()).toEqual([0, 0, -4.5]);
  expect(copy.boundingBox?.max.toArray()).toEqual([4.25, 0, -1.5]);
  expect(copy.boundingSphere?.center.toArray()).toEqual([2.125, 0, -3]);
  expect(copy.boundingSphere?.radius).toBe(Math.sqrt(2.125 ** 2 + 1.5 ** 2));
  expect(sibling.geometry).toBe(rest);
  expect(frame(rest)).toEqual(original);
  expect(rest.boundingBox?.min.z).toBe(-3);
  expect(press.apply(vine, [hit(4.25, 1)])).not.toBe(key);
  expect(mesh.geometry).toBe(copy);
  expect(frame(copy)).toEqual([[0, 0, -3, 4.25, 0, -1], original[1], original[2]]);
  expect(press.apply(vine, [hit()])).toBe(key);
  expect(frame(mesh.geometry)).toEqual(bent);
  press.dispose();
});

it('breaks equal-depth ties by canonical source order, including the sign of the slope', () => {
  const left = { ...vine, carryPress: [hit(-4.25)] };
  const right = { ...vine, carryPress: [hit(4.25)] };
  for (const sources of [[right, left], [left, right]]) {
    const mesh = piece(0, 0, 0);
    mesh.geometry.setAttribute('normal', new Float32BufferAttribute([0, 0, 1], 3));
    const press = new VinePress([mesh]);
    const spheres = carrySpheres(sources);
    expect(spheres).toEqual([hit(-4.25), hit(4.25)]);
    press.apply(vine, spheres);
    expect(mesh.geometry.getAttribute('position').getZ(0)).toBe(-1.5);
    expect(mesh.geometry.getAttribute('normal').getX(0)).toBe(Math.fround(-Math.SQRT1_2));
    press.dispose();
  }
});

it('pins the ends, skips untouched pieces and leaves placements containing skin alone', () => {
  const pinned = piece(0, -6, 0, 0, 6, 0, 0, 0, -4);
  const outside = piece(7, 0, 0);
  const moving = piece(0, 4.5, 0);
  const pieces = [pinned, outside, moving];
  const originals = pieces.map(m => m.geometry);
  const skinned = new VinePress([...pieces, new SkinnedMesh()]);
  expect(skinned.apply(vine, [hit(0, 3, 4.5)])).toBe('');
  expect(moving.geometry).toBe(originals[2]);
  const press = new VinePress(pieces);
  press.apply(vine, [hit(0, 3, 4.5)]);
  expect(pinned.geometry).toBe(originals[0]);
  expect(outside.geometry).toBe(originals[1]);
  expect(moving.geometry.getAttribute('position').getZ(0)).toBe(-1.5);
  press.dispose();
});

it('declines the entire placement for a transformed mesh or an authored parent, not a moved host', () => {
  const a = piece(0, 0, 0), b = piece(0, 0, 0);
  const originals = [a.geometry, b.geometry];
  const nested = new Group().add(b);
  const root = new Group().add(a, nested);
  const host = new Group().add(root);
  host.position.z = 15;
  const unchanged = () => {
    const press = new VinePress([a, b], root);
    expect(press.apply(vine, [hit()])).toBe('');
    expect(a.geometry).toBe(originals[0]);
    expect(b.geometry).toBe(originals[1]);
    press.dispose();
  };
  b.position.x = 1;
  unchanged();
  b.position.x = 0;
  nested.scale.y = 2;
  unchanged();
  nested.scale.y = 1;
  nested.matrixAutoUpdate = false;
  nested.matrix.makeTranslation(0, 0, 1);
  unchanged();
  nested.matrix.identity();
  const press = new VinePress([a, b], root);
  expect(press.apply(vine, [hit()])).not.toBe('');
  expect(a.geometry).not.toBe(originals[0]);
  expect(b.geometry).not.toBe(originals[1]);
  press.dispose();
});

it('releases on lost contact and disposes each owned copy exactly once, never the original', () => {
  const mesh = piece(0, 0, 0);
  const rest = mesh.geometry;
  const press = new VinePress([mesh]);
  const disposed: string[] = [];
  rest.addEventListener('dispose', () => disposed.push('rest'));
  for (const action of ['release', 'dispose']) {
    press.apply(vine, [hit()]);
    const copy = mesh.geometry;
    expect(copy).not.toBe(rest);
    copy.addEventListener('dispose', () => disposed.push(action));
    if (action === 'release') expect(press.apply(vine, [])).toBe('');
    else press.dispose();
    expect(mesh.geometry).toBe(rest);
    expect(disposed.at(-1)).toBe(action);
  }
  press.dispose();
  expect(disposed).toEqual(['release', 'dispose']);
});

it('reports invalid contacts and filters them without dropping valid neighbours', () => {
  const bad = [hit(NaN), hit(0, Infinity), ...[0, -1, Infinity].map(radiusM => ({ ...hit(), radiusM }))];
  expect(validPress(hit())).toBe(true);
  for (const s of bad) {
    expect(validPress(s)).toBe(false);
    const model = { ...vine, carryPress: [s, hit()] };
    expect(faultsOf([model], ['gate']).join()).toContain('carry contacts');
    expect(carrySpheres([model])).toEqual([hit()]);
  }
});

it('rejects missing contacts and coordinates, even when the array has the expected length', () => {
  const missing: Contact['at'] = [0, 1, 0];
  Reflect.deleteProperty(missing, 1);
  const sparse = new Array<Contact>(2);
  sparse[1] = hit();
  for (const carryPress of [sparse, [{ ...hit(), at: missing }, hit()]]) {
    const model = { ...vine, carryPress };
    expect(faultsOf([model], ['gate']).join()).toContain('carry contacts');
    expect(carrySpheres([model])).toEqual([hit()]);
  }
  expect(carryBox({ ...vine, pose: { p: missing, q: NO_TURN } })).toBeNull();
  expect(carryBox({ ...vine, failedStandIn: { ...box, pose: { p: missing, q: NO_TURN } } })).toBeNull();
  const size: Contact['at'] = [1, 1, 1];
  Reflect.deleteProperty(size, 2);
  expect(carryBox({ ...vine, failedStandIn: { ...box, shape: { kind: 'box', size } } })).toBeNull();
});

it('requires an opted-in whole model at identity with its own unturned box', () => {
  expect(faultsOf([vine], ['gate'])).toEqual([]);
  expect(carryBox(vine)).toEqual({ at: [0, 0, -1.5], size: [12, 12, 3] });
  const invalid: BuiltModel[] = [
    { ...vine, node: 'leaf' }, { ...vine, bones: {} }, { ...vine, pose: box.pose },
    { ...vine, failedStandIn: { ...box, piece: 'other' } },
    { ...vine, failedStandIn: { ...box, pose: { p: box.pose.p, q: [0, 1, 0, 0] } } },
    { ...vine, failedStandIn: { ...box, shape: { kind: 'box', size: [1, 1, 0] } } },
  ];
  for (const model of invalid) {
    expect(carryBox(model)).toBeNull();
    expect(faultsOf([model], ['gate']).join()).toContain('yielding to a carry');
  }
  const plain = { ...vine };
  delete plain.yieldsToCarry;
  expect(carryBox(plain)).toBeNull();
  expect(faultsOf([plain], ['gate'])).toEqual([]);
});

it('sweeps left in front of stone, with a pinned jamb, lintel, floor and unchanged depth', () => {
  // x spans -6..6, width limit 3. The right edge moves by 3, halfway across the ramp by 1.5.
  const mover = piece(6, 0, -1, 1.5, 0, -2, -3, 0, 0, 6, 3, 0, 6, -6, 0);
  const rest = mover.geometry;
  const press = new VinePress([mover]);
  const side: BuiltModel = { ...vine, yieldsToCarry: 'left' };
  expect(faultsOf([side], ['gate'])).toEqual([]);
  const initial = Array.from(rest.getAttribute('position').array);
  const signature = press.apply(side, [hit()]);
  expect(signature).not.toBe('');
  expect(Array.from(mover.geometry.getAttribute('position').array)).toEqual([
    3, 0, -1, 0, 0, -2, -3, 0, 0, 6, 3, 0, 6, -6, 0,
  ]);
  expect(Array.from(rest.getAttribute('position').array)).toEqual(initial);
  expect(press.apply(vine, [hit()])).not.toBe(signature);
  expect(mover.geometry.getAttribute('position').getX(1)).toBe(1.5);
  expect(mover.geometry.getAttribute('position').getZ(1)).toBeLessThan(-2);
  expect(press.apply(side, [hit()])).toBe(signature);
  expect(mover.geometry.getAttribute('position').getZ(1)).toBe(-2);
  expect(press.apply(side, [hit(9)])).toBe('');
  expect(mover.geometry).toBe(rest);
  press.dispose();
});

it('preserves the tangent plane on a sideways bend and leaves the tangent sign alone', () => {
  const mover = piece(6, 1.5, -1);
  const g = mover.geometry;
  g.setAttribute('normal', new Float32BufferAttribute([1, 0, 0], 3));
  g.setAttribute('tangent', new Float32BufferAttribute([0, 1, 0, -1], 4));
  const press = new VinePress([mover]);
  press.apply({ ...vine, yieldsToCarry: 'left' }, [hit()]);
  // Halfway to the lintel: y slope -1.5; the normal is (1,-1.5,0), tangent (1.5,1,0).
  const a = Math.fround(1 / Math.hypot(1.5, 1)), b = Math.fround(1.5 / Math.hypot(1.5, 1));
  expect(frame(mover.geometry)).toEqual([[4.5, 1.5, -1], [a, -b, 0], [b, a, 0, -1]]);
  press.dispose();
  expect(mover.geometry).toBe(g);
});

it('rejects unknown directions rather than bending through a backing surface', () => {
  const bad = { ...vine, yieldsToCarry: 'right' } as unknown as BuiltModel;
  expect(carryBox(bad)).toBeNull();
  expect(faultsOf([bad], ['gate']).join()).toContain('yielding to a carry');
});
