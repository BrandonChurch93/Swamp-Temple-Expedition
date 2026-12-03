import { describe, expect, it } from 'vitest';
import { nearest, presetList } from './presets.ts';

describe('presets and the repair of a bad address value', () => {
  it('names the start, every unit, the look sample before and after, and the start of the escape', () => {
    const names = presetList(['landing', 'boardwalk'], 'boardwalk').map((p) => p.name);
    expect(names).toEqual(['start', 'landing', 'boardwalk', 'boardwalk.before', 'boardwalk.after', 'escape.start']);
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
