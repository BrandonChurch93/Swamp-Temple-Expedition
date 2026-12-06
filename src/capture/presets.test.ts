import { describe, expect, it } from 'vitest';
import { nearest, presetList } from './presets.ts';

describe('presets and the repair of a bad address value', () => {
  it('names the start, every unit, the look sample before and after, and the start of the escape', () => {
    const names = presetList(['landing', 'boardwalk'], 'boardwalk').map((p) => p.name);
    expect(names).toEqual(['start', 'landing', 'boardwalk', 'boardwalk.before', 'boardwalk.after', 'escape.start']);
  });
  it('lists the set-back points it is handed last, by their names as they come, and none twice', () => {
    const backs = [{ name: 'back.one', what: 'one' }, { name: 'back.two', what: 'two' }, { name: 'back.one', what: 'one again' }, { name: 'landing', what: 'a name a unit has' }];
    const list = presetList(['landing'], null, backs);
    expect(list.map((p) => p.name)).toEqual(['start', 'landing', 'escape.start', 'back.one', 'back.two']);
    expect(list[3]).toEqual({ name: 'back.one', what: 'one', built: false });
  });
  it('lists after the set-back points the states that a preset of their own name enters, as the page hands them on: one list, in that order', () => {
    const backs = [{ name: 'back.one', what: 'one' }];
    const enters = [{ name: 'hall.fight', what: 'the world started at the fight' }, { name: 'back.one', what: 'a name a set-back has' }];
    const list = presetList(['landing'], null, [...backs, ...enters]);
    expect(list.map((p) => p.name)).toEqual(['start', 'landing', 'escape.start', 'back.one', 'hall.fight']);
    expect(list[4]).toEqual({ name: 'hall.fight', what: 'the world started at the fight', built: false });
  });
  it('keeps a good value, and repairs a bad one to the nearest good one', () => {
    const good = ['live', 'autopilot', 'capture', 'probe'];
    expect(nearest('capture', good, 'live')).toEqual({ value: 'capture', repaired: false });
    expect(nearest(null, good, 'live')).toEqual({ value: 'live', repaired: false });
    expect(nearest('captur', good, 'live')).toEqual({ value: 'capture', repaired: true });
    expect(nearest('PROBE', good, 'live')).toEqual({ value: 'probe', repaired: true });
    expect(nearest('zzzzzzzzzzzz', good, 'live').repaired).toBe(true);
  });
});
