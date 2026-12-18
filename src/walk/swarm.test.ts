import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readWalkSources } from './sources-node.ts';
import { makeWorld } from './state.ts';
import { stepSwarm, swarmAt, swarmTimes, type SwarmState } from './swarm.ts';
import { cueTimesInTicks } from './timing.ts';

const sources = readWalkSources(resolve(__dirname, '../..'));
const world = makeWorld(sources, []);
const times = swarmTimes(world);
const { seed } = sources.config;
const advance = (s: SwarmState | undefined, tick: number, eligible = true, setBack = false, k = seed) =>
  stepSwarm(s, { tick, seed: k, eligible, setBack, times });
const points = (s?: SwarmState) => swarmAt(s, seed, times);
const on = (tick: number, s?: SwarmState) => {
  for (let i = s ? s.tick + 1 : 0; i <= tick; i++) s = advance(s, i).state;
  return s!;
};
function firstTap(k: number) {
  let s: SwarmState | undefined;
  for (let tick = 0; tick < 18000; tick++) {
    const out = advance(s, tick, true, false, k);
    if (out.tapped) return tick;
    s = out.state;
  }
  throw new Error('No contact in the surveyed take for seed ' + k);
}

describe('insects at the raised lantern (006, rule 11)', () => {
  it('uses the actual table, waits for eligibility and gathers once within its own interval', () => {
    expect(cueTimesInTicks(world, 'A08')).toEqual({ withinTicks: 180 });
    expect(cueTimesInTicks(world, 'L09')).toEqual({ leastGapTicks: 1800 });
    expect(times).toEqual({ withinTicks: 180, leastGapTicks: 1800, hz: 60 });
    expect(points()).toEqual([]);
    let s: SwarmState | undefined;
    const raised = 550;
    const edges: number[] = [];
    for (let t = 0; t <= raised + 180; t++) {
      const out = advance(s, t, t >= raised);
      s = out.state;
      if (out.gathered) edges.push(t);
      expect(out.tapped).toBe(false);
      if (t < raised) expect(points(s)).toEqual([]);
      if (t === raised + 90) {
        const weights = points(s).map(p => p.weight);
        expect(new Set(weights).size).toBeGreaterThan(2);
        expect(weights.some(w => w > 0 && w < 1)).toBe(true);
      }
    }
    expect(edges).toEqual([raised + 179]);
    expect(points(s).every(p => p.weight === 1)).toBe(true);
    expect(advance(s, s!.tick).gathered).toBe(false);
    const later = advance(s, 50000);
    expect(later.tapped || later.gathered).toBe(false);
    expect(later.state.gatheringTicks).toBe(1);
  });

  it('replays immutable state, varies with seed and never delivers a contact twice', () => {
    const tick = firstTap(seed);
    expect(firstTap(seed + 1)).not.toBe(tick);
    const s = Object.freeze(on(tick - 1));
    const saved = JSON.stringify(s);
    const hit = advance(s, tick);
    expect(hit.tapped).toBe(true);
    expect(advance(JSON.parse(saved), tick)).toStrictEqual(hit);
    expect(JSON.stringify(s)).toBe(saved);
    expect(points(hit.state)).toStrictEqual(points(JSON.parse(JSON.stringify(hit.state))));
    expect(advance(hit.state, tick)).toEqual({ state: hit.state, gathered: false, tapped: false });
    expect(swarmAt(s, seed + 1, times)).not.toEqual(points(s));
  });

  it('surveys every leg and the inter-tick chords over five minutes', () => {
    const taps: number[] = [], edges: number[] = [];
    let s: SwarmState | undefined;
    let prev = points(), maxStep = 0, minOutside = Infinity;
    const ids = points(on(179)).map(p => p.id);
    expect(new Set(ids).size).toBe(6);
    for (let t = 0; t < 18000; t++) {
      const out = advance(s, t);
      s = out.state;
      const now = points(s);
      if (out.gathered) edges.push(t);
      if (out.tapped) taps.push(t);
      if (now.length !== 6 || now.filter(p => p.kind === 'moth').length !== 2) throw new Error('wrong flock at ' + t);
      let touching = 0;
      for (const [i, p] of now.entries()) {
        const [x, y, z] = p.point;
        if (p.id !== ids[i] || ![x, y, z, p.weight].every(Number.isFinite)
          || p.weight < 0 || p.weight > 1 || (t >= 179 && p.weight !== 1)) throw new Error('bad sample at ' + t);
        const [a, b, c] = prev[i]?.point ?? p.point;
        const dx = x - a, dz = z - c;
        maxStep = Math.max(maxStep, Math.hypot(dx, y - b, dz));
        // Minimum radius over the whole segment, not only the endpoints.
        const u = Math.min(1, Math.max(0, -(a * dx + c * dz) / (dx * dx + dz * dz || 1)));
        const radius = Math.hypot(a + u * dx, c + u * dz);
        if (radius < .13) {
          if (p.kind !== 'moth' || x !== 0 || a !== 0 || y !== -.045 || b !== -.045
            || Math.min(z, c) < .0396 || Math.max(z, c) > .23) throw new Error('outside clear lane at ' + t);
        } else minOutside = Math.min(minOutside, radius);
        const contact = x === 0 && y === -.045 && z === .0396;
        if (contact !== p.tapping) throw new Error('wrong contact at ' + t);
        if (contact) touching++;
      }
      if (touching !== Number(out.tapped)) throw new Error('wrong edge at ' + t);
      prev = now;
    }
    const gaps = taps.slice(1).map((t, i) => t - taps[i]);
    console.log('swarm', seed, 'ticks 0..17999', edges, 'contacts', taps, 'gaps', gaps, 'max m/tick', maxStep, 'min outside m', minOutside);
    expect(edges).toEqual([179]);
    expect(taps[0]).toBeGreaterThan(180);
    expect(new Set(gaps).size).toBeGreaterThan(1);
    expect(gaps.every(g => g >= times.leastGapTicks)).toBe(true);
    expect(maxStep).toBeLessThan(.04);
    expect(minOutside).toBeGreaterThanOrEqual(.13);
  });

  it('withdraws instead of touching when lowered, even on the contact tick; re-raises without a jump', () => {
    const t = firstTap(seed);
    const before = on(t - 1);
    let s = before;
    let z = points(s)[0].point[2];
    for (let i = 0; i < 12; i++) {
      const next = advance(s, t + i, i > 1);
      expect(next.tapped).toBe(false);
      const p = points(next.state)[0];
      expect(p.point[2]).toBeGreaterThan(z);
      expect(p.point[2] - z).toBeLessThan(.02);
      expect(p.tapping).toBe(false);
      z = p.point[2];
      s = next.state;
    }
    s = before;
    for (let i = 0; i < 100; i++) {
      const out = advance(s, t + i, false);
      expect(out.gathered || out.tapped).toBe(false);
      s = out.state;
      if (i === 40) expect(points(s).some(p => p.weight > 0 && p.weight < 1)).toBe(true);
    }
    expect(points(s)).toEqual([]);
    const reset = advance(before, t, true, true);
    expect(points(reset.state)).toEqual([]);
    expect(reset.tapped).toBe(false);
  });

  it('keeps the last contact through stow, setback and retake, with no debt on skipped ticks', () => {
    const t = firstTap(seed);
    let s = on(t);
    const gathered: number[] = [];
    for (let i = 1; i < times.leastGapTicks; i++) {
      const out = advance(s, t + i, i > 120, i === 200 || i === 550);
      expect(out.tapped).toBe(false);
      if (out.gathered) gathered.push(i);
      s = out.state;
      expect(s.lastTap).toBe(t);
      if (i === 200 || i === 550) expect(points(s)).toEqual([]);
    }
    expect(gathered).toEqual([380, 730]);
    const late = advance(s, t + 50000);
    expect(late.tapped || late.gathered).toBe(false);
    expect(late.state.lastTap).toBe(t);
  });
});
