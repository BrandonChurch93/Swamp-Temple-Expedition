import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';
import { expect, it } from 'vitest';
import { faultsOf, NO_TURN, validPress, type BuiltModel, type StandIn } from './draw.ts';
import { carrySpheres, VinePress } from './vine-press.ts';

const box: StandIn = {
  is: 'standin', part: 'vine', unit: 'gate', standIn: true,
  pose: { p: [0, 0, -1.5], q: NO_TURN }, shape: { kind: 'box', size: [12, 12, 3] },
};
const plain: BuiltModel = {
  is: 'model', part: box.part, unit: box.unit, standIn: false, file: 'public/vine.glb',
  pose: { p: [0, 0, 0], q: NO_TURN }, failedStandIn: box,
};
type Contact = NonNullable<BuiltModel['carryPress']>[number];
const hit: Contact = { at: [0, 0, 1 + 3 / 32 - 3], radiusM: 1 };
const full = { ...hit, strength: 1 }, half = { ...hit, strength: 0.5 }, zero = { ...hit, strength: 0 };
const collect = (...carryPress: Contact[]) => carrySpheres([{ ...plain, carryPress }]);

it('accepts zero without collecting it and rejects invalid strengths without losing valid contacts', () => {
  const carryPress = [hit, full, half, zero];
  expect(carryPress.every(validPress)).toBe(true);
  expect(faultsOf([{ ...plain, carryPress }], ['gate'])).toEqual([]);
  expect(collect(zero, half)).toEqual([half]);
  for (const strength of [-0.01, 1.01, NaN, Infinity, -Infinity, null, '0.5']) {
    const bad = { ...hit, strength } as Contact;
    expect(validPress(bad)).toBe(false);
    expect(faultsOf([{ ...plain, carryPress: [bad, half] }], ['gate']).join()).toContain('carry contacts');
    expect(collect(bad, half)).toEqual([half]);
  }
});

const stem: Contact = { ...hit, depthOnly: true };

it('accepts only true as a supplied depth-only flag', () => {
  expect(validPress(stem)).toBe(true);
  expect(faultsOf([{ ...plain, carryPress: [stem] }], ['gate'])).toEqual([]);
  for (const depthOnly of [false, null, 1, 'true']) {
    const bad = { ...hit, depthOnly } as unknown as Contact;
    expect(validPress(bad)).toBe(false);
    expect(faultsOf([{ ...plain, carryPress: [bad] }], ['gate']).join()).toContain('carry contacts');
    expect(collect(bad, stem)).toEqual([stem]);
  }
});

it('moves the strand together between pins and eases out over one radius beyond either end', () => {
  const vine: BuiltModel = { ...plain, yieldsToCarry: true };
  const rest = new BufferGeometry();
  rest.setAttribute('position', new Float32BufferAttribute([0, -6, 0, 0, -4, 0, 0, 2, 0, 0, 6, 0], 3));
  const mesh = new Mesh(rest);
  const press = new VinePress([mesh]);
  function check(z: number, ...contacts: Contact[]) {
    press.apply(vine, collect(...contacts));
    expect(Array.from(mesh.geometry.getAttribute('position').array)).toEqual([
      0, -6, 0, 0, -4, z, 0, 2, z, 0, 6, 0,
    ]);
    if (z === 0) expect(mesh.geometry).toBe(rest);
  }
  const at = (y: number): Contact => ({ radiusM: 2, at: [0, y, 2 + 3 / 32 - 3] });
  check(-3, at(-5));
  check(-3, at(5));
  for (const sign of [-1, 1]) {
    check(-3, at(sign * 6));
    check(-2.53125, at(sign * 6.5));
    check(-1.5, at(sign * 7));
    check(-0.46875, at(sign * 7.5));
    check(0, at(sign * 8));
  }
  const fading: Contact = { ...stem, strength: 0.5 };
  const shallow: Contact = { at: [0, 0, 3 / 32], radiusM: 1 };
  check(-3, fading, hit);
  check(-1.5, shallow, fading);
  check(-1, shallow);
  check(0);
  press.dispose();
});

it('keeps sideways pressure local in height and ignores even a stronger depth-only contact', () => {
  const gate: BuiltModel = { ...plain, yieldsToCarry: 'left' };
  const rest = new BufferGeometry();
  rest.setAttribute('position', new Float32BufferAttribute([6, 0, 0], 3));
  const mesh = new Mesh(rest);
  const press = new VinePress([mesh]);
  const high: Contact = { ...hit, at: [0, 6, hit.at[2]] };
  press.apply(gate, collect(hit));
  expect(mesh.geometry.getAttribute('position').getX(0)).toBe(3);
  press.apply(gate, collect(high, stem));
  expect(mesh.geometry.getAttribute('position').getX(0)).toBe(4.5);
  press.apply(gate, collect(stem));
  expect(mesh.geometry).toBe(rest);
  press.dispose();
});

for (const yieldsToCarry of [true, 'left'] as const) {
  const side = yieldsToCarry === 'left';
  it(`releases a fixed ${side ? 'left' : 'depth'} press without changing a neighbour or the file`, () => {
    const vine = { ...plain, yieldsToCarry };
    const point = (amount: number) => side ? [6 - amount, 0, 0] : [0, 0, 0 - amount];
    const rest = new BufferGeometry();
    rest.setAttribute('position', new Float32BufferAttribute(point(0), 3));
    rest.computeBoundingBox();
    rest.computeBoundingSphere();
    const mesh = new Mesh(rest), neighbour = new Mesh(rest);
    const press = new VinePress([mesh]), held = new VinePress([neighbour]);
    function check(g: BufferGeometry, amount: number) {
      expect(Array.from(g.getAttribute('position').array)).toEqual(point(amount));
      expect(g.boundingBox?.min.toArray()).toEqual(point(amount));
      expect(g.boundingBox?.max.toArray()).toEqual(point(amount));
      expect(g.boundingSphere?.center.toArray()).toEqual(point(amount));
    }

    const key = press.apply(vine, [hit]);
    expect(key).not.toBe('');
    expect(press.apply(vine, [full])).toBe(key);
    expect(held.apply(vine, [full])).toBe(key);
    check(mesh.geometry, 3);
    const partial = press.apply(vine, [half]);
    expect(partial).not.toBe(key);
    expect(partial).not.toBe('');
    check(mesh.geometry, 1.5);
    const copy = mesh.geometry;
    expect(press.apply(vine, [half])).toBe(partial);
    expect(mesh.geometry).toBe(copy);
    check(copy, 1.5);
    check(rest, 0);
    check(neighbour.geometry, 3);

    const mixed = press.apply(vine, collect(full, half));
    expect(press.apply(vine, collect(half, full))).toBe(mixed);
    check(mesh.geometry, 3);
    expect(press.apply(vine, [half])).toBe(partial);
    check(mesh.geometry, 1.5);
    expect(press.apply(vine, [zero])).toBe('');
    expect(mesh.geometry).toBe(rest);
    check(rest, 0);
    check(neighbour.geometry, 3);

    const whole = { ...vine, piece: 'whole', failedStandIn: { ...box, piece: 'whole' } };
    const cut = { ...vine, piece: 'cut', failedStandIn: { ...box, piece: 'cut' } };
    for (const model of [cut, plain]) {
      expect(press.apply(whole, [half])).not.toBe('');
      check(mesh.geometry, 1.5);
      expect(press.apply(model, [half])).toBe('');
      expect(mesh.geometry).toBe(rest);
      check(rest, 0);
    }
    press.dispose();
    held.dispose();
  });
}
