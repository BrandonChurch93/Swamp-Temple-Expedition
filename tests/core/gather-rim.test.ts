// The rim rule of the gathering in a visitor's window (src/core/renderer.ts, GATHER_FRAG and GATHER_RIM), pinned
// by the lead's word of Dec 8, 2026, 12:08 PM MT, passed on in the deputy's note n3112: "a test that pins the rule
// (the rim's share and the four constants) ... in a test file of its own, no other test touched."
//
// What is held here: the numbers of the rule (the four the lead named, and the two the rule has gained since: the
// grain taken off a rim and the share in calm air); that the shader declares each of them once, from those numbers;
// the lines of the shader that make the rule, word for word but for white space, and their order; and what share
// of the new frame the numbers give at a rim, worked out here beside the gathering's own share for the film tier's
// number of samples, read from the config.
//
// What is not held here: pixels. This file opens no page; it reads the shader as text. What the rule does to a
// drawn frame is held by the page tests of the gathering (tests/core/page.test.mjs, part window) and by the
// measures in src/core/REPORT.md.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { GATHER_FRAG, GATHER_RIM } from '../../src/core/renderer.ts';
import { gatherShare } from '../../src/core/sampler.ts';

/** The shader's code: its comments taken out, every run of white space as one blank, so no indent pins anything. */
const SHADER = GATHER_FRAG.replace(/\/\/[^\n]*/g, '').replace(/\s+/g, ' ');

/** Where a line stands in the shader, once and no more. */
function placeOf(line: string): number {
  const first = SHADER.indexOf(line);
  expect(first, `the shader holds the line: ${line}`).toBeGreaterThanOrEqual(0);
  expect(SHADER.indexOf(line, first + 1), `the shader holds the line once: ${line}`).toBe(-1);
  return first;
}

/** The shader language's smoothstep. */
function smoothstep(low: number, high: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - low) / (high - low)));
  return t * t * (3 - 2 * t);
}

/** The new frame's share on the nearer side of a rim whose two sides stand `apart`, by the numbers of the rule. */
function rimShare(share: number, apart: number): number {
  const plain = smoothstep(GATHER_RIM.faint, GATHER_RIM.plain, apart);
  return share + (Math.max(share, GATHER_RIM.share) - share) * plain;
}

describe("the rim rule of the gathering in a visitor's window", () => {
  const raw = readRawConfig(resolve(__dirname, '..', '..')) as { tiers: { film: { samples: number } } };
  const own = gatherShare(raw.tiers.film.samples);

  it('has its numbers: the four of the rim, the grain taken off a rim, the share in calm air', () => {
    expect(GATHER_RIM).toEqual({ deeper: 0.1, share: 0.3, faint: 0.1, plain: 0.3, grain: 2, calm: 0.5 });
    expect(Object.keys(GATHER_RIM)).toHaveLength(6);
  });

  it('declares each number once in the shader, by its name, from those numbers and from nowhere else', () => {
    const names: Record<keyof typeof GATHER_RIM, string> = {
      deeper: 'EDGE_DEEPER', share: 'EDGE_SHARE', faint: 'EDGE_FAINT', plain: 'EDGE_PLAIN', grain: 'EDGE_GRAIN', calm: 'CALM_SHARE',
    };
    for (const [key, name] of Object.entries(names) as [keyof typeof GATHER_RIM, string][]) {
      const found = [...SHADER.matchAll(new RegExp(`const float ${name} = ([^;]+);`, 'g'))];
      expect(found, `${name} is declared once`).toHaveLength(1);
      // A float of the shader's language is written with its point: a whole number without one does not compile.
      expect(found[0][1], `${name} is written as a float`).toMatch(/^\d+\.\d+$/);
      expect(Number(found[0][1]), `${name} is the number ${key}`).toBe(GATHER_RIM[key]);
    }
    expect([...SHADER.matchAll(/const float [A-Z_]+ = /g)], 'the shader of the gathering names no other number of its own').toHaveLength(6);
  });

  it('keeps the lines that make the rule, in their order', () => {
    const rest = placeOf('if (uRest == 1 && calm(world.xyz / world.w)) {');
    const rim = placeOf('if (abs(d - deep) > EDGE_DEEPER * min(d, deep)) {');
    const nearer = placeOf('if (d < deep) nearer = false;');
    const ownDepth = placeOf('if (!nearer) { lo = loHere; hi = hiHere; }');
    const neither = placeOf('if (!stood && !rode) return;');
    const begins = placeOf('float share = uShare;');
    const atRim = placeOf('if (beyonds > 0.5 && heres > 0.5 && nearer) {');
    const within = placeOf('vec3 within = sqrt(max(here2 - heres * a * a + beyond2 - beyonds * b * b, vec3(0.0)) / max(heres + beyonds - 2.0, 1.0));');
    const apart = placeOf('vec3 apart = max(abs(a - b) - EDGE_GRAIN * within, vec3(0.0)) / max(a + b, vec3(1e-6));');
    const plain = placeOf('float plain = smoothstep(EDGE_FAINT, EDGE_PLAIN, max(apart.r, max(apart.g, apart.b)));');
    const share = placeOf('share = mix(uShare, max(uShare, EDGE_SHARE), plain);');
    const calm = placeOf('if (uRest == 0 && stood && beyonds < 0.5) share = uShare * CALM_SHARE;');
    const out = placeOf('outColor = vec4(mix(clamp(held, lo, hi), now.rgb, share), deep);');
    const order = [rest, rim, nearer, ownDepth, neither, begins, atRim, within, apart, plain, share, calm, out];
    expect(order).toEqual([...order].sort((a, b) => a - b));
    // The two sides of a rim are told by the first of these lines alone, and the share is set by these lines alone.
    expect(SHADER.split('EDGE_DEEPER').length - 1).toBe(2);
    expect([...SHADER.matchAll(/\bshare = /g)]).toHaveLength(3);
  });

  it('leaves a frame at rest in calm air to the plain mean: that branch ends before the rule begins', () => {
    const rest = placeOf('if (uRest == 1 && calm(world.xyz / world.w)) {');
    const mean = placeOf('outColor = vec4(mix(mean, now.rgb, uShare), deep); return;');
    const rule = placeOf('vec3 loHere = now.rgb;');
    expect(rest).toBeLessThan(mean);
    expect(mean).toBeLessThan(rule);
    // No number of the rule is read before the rule begins.
    for (const name of ['EDGE_SHARE', 'EDGE_FAINT', 'EDGE_PLAIN', 'EDGE_GRAIN', 'CALM_SHARE']) {
      expect(SHADER.indexOf(name, SHADER.indexOf('void main()')), name).toBeGreaterThan(rule);
    }
  });

  it("gives the rim's share by its numbers, beside the gathering's own share at the film tier's samples", () => {
    // Under EDGE_FAINT a rim does not count: the gathering's own share.
    expect(rimShare(own, 0)).toBe(own);
    expect(rimShare(own, GATHER_RIM.faint)).toBe(own);
    // From EDGE_PLAIN up it counts in full: EDGE_SHARE, which is more than the gathering's own share.
    expect(own).toBeLessThan(GATHER_RIM.share);
    expect(rimShare(own, GATHER_RIM.plain)).toBeCloseTo(GATHER_RIM.share, 12);
    expect(rimShare(own, 1)).toBeCloseTo(GATHER_RIM.share, 12);
    // Half way between the two it is half way between the two shares, and it never falls as the sides part.
    expect(rimShare(own, (GATHER_RIM.faint + GATHER_RIM.plain) / 2)).toBeCloseTo((own + GATHER_RIM.share) / 2, 12);
    let last = own;
    for (let apart = 0; apart <= 1; apart += 1 / 64) {
      const now = rimShare(own, apart);
      expect(now).toBeGreaterThanOrEqual(last);
      expect(now).toBeLessThanOrEqual(GATHER_RIM.share);
      last = now;
    }
    // A gathering whose own share is over EDGE_SHARE (few frames) keeps its own share at a rim.
    const few = gatherShare(1);
    expect(few).toBeGreaterThan(GATHER_RIM.share);
    expect(rimShare(few, 1)).toBe(few);
    // In calm air while the eyes move the new frame counts for CALM_SHARE of the gathering's own share.
    expect(own * GATHER_RIM.calm).toBeCloseTo(own / 2, 12);
    expect(own * GATHER_RIM.calm).toBeLessThan(own);
  });
});
