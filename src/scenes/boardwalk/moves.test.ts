// The pieces of the cut curtain while they move: each starts where it hung, ends at the rest the file holds,
// and jumps nowhere between.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../../tests/scenes/checks.ts';
import { poseOfNode } from './moves.ts';
import type { ModelTable, NodeRow } from './models.ts';
import { UNIT } from './system.ts';

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ units: Record<string, { build: { models: string } }> }>('config', 'showcase.json');
const table = json<ModelTable>(config.units[UNIT].build.models);
const nodes: NodeRow[] = table.parts.flatMap((row) => row.nodes ?? []);
const swings = nodes.filter((node) => node.moves?.kind === 'swing');
const falls = nodes.filter((node) => node.moves?.kind === 'fall');
/** The angle between two turns, in degrees (each brought to length one first: the table's turns are written to six places). */
const apart = (a: readonly number[], b: readonly number[]): number => {
  const [na, nb] = [Math.hypot(...a), Math.hypot(...b)];
  const sign = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  const gap = Math.hypot(...a.map((v, i) => v / na - (sign * b[i]) / nb));
  return (4 * Math.asin(Math.min(1, gap / 2)) * 180) / Math.PI;
};
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('the cut curtain of the boardwalk in pieces that move', () => {
  it('has stubs that swing and lengths that fall in the table', () => {
    expect(swings.length).toBeGreaterThan(0);
    expect(falls.length).toBeGreaterThan(0);
  });

  it('stands each piece at the tick of the cut where it hung in the whole curtain: no turn, a length at the place it fell from', () => {
    for (const node of nodes) {
      const pose = poseOfNode(node, 0);
      const hung = node.moves?.kind === 'fall' ? node.moves.from : node.at.p;
      expect(far(pose.p, hung), node.node).toBeLessThan(1e-9);
      expect(apart(pose.q, node.moves?.kind === 'fall' ? [0, 0, 0, 1] : node.at.q), node.node).toBeLessThan(1e-4);
    }
  });

  it('stands each piece at the end, and after it, at the rest the file holds', () => {
    for (const node of nodes) for (const share of [1, 1.5]) {
      const pose = poseOfNode(node, share);
      expect([...pose.p], node.node).toEqual(node.at.p);
      expect([...pose.q], node.node).toEqual(node.at.q);
    }
    // And it comes to that rest, it does not jump to it.
    for (const node of nodes) {
      const pose = poseOfNode(node, 1 - 1e-6);
      expect(far(pose.p, node.at.p), node.node).toBeLessThan(1e-4);
      expect(apart(pose.q, node.at.q), node.node).toBeLessThan(0.01);
    }
  });

  it('moves no piece by a jump: from one step of the time to the next a place changes little and a turn changes little', () => {
    const steps = 240;
    for (const node of nodes) {
      let before = poseOfNode(node, 0);
      for (let i = 1; i <= steps; i += 1) {
        const now = poseOfNode(node, i / steps);
        expect(far(now.p, before.p), `${node.node} at step ${i}`).toBeLessThan(0.1);
        expect(apart(now.q, before.q), `${node.node} at step ${i}`).toBeLessThan(8);
        before = now;
      }
    }
  });

  it('swings a stub about its own place, never wider than the table says, and moves it at all', () => {
    for (const node of swings) {
      let widest = 0;
      for (let i = 0; i <= 240; i += 1) {
        const pose = poseOfNode(node, i / 240);
        expect([...pose.p], node.node).toEqual(node.at.p);
        widest = Math.max(widest, apart(pose.q, node.at.q));
      }
      const deg = node.moves?.kind === 'swing' ? Math.abs(node.moves.deg) : 0;
      expect(widest, node.node).toBeLessThanOrEqual(deg + 1e-6);
      expect(widest, node.node).toBeGreaterThan(deg / 10);
    }
  });

  it('gives the same pose for the same share', () => {
    for (const node of nodes) expect(poseOfNode(node, 0.37)).toEqual(poseOfNode(node, 0.37));
  });
});
