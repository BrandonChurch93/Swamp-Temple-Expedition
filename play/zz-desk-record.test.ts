// SCRATCH (not committed): the node walk of tests/scenes/hands-on-desk.test.ts (the near half from a desktop, by the page's own
// device), with every call the test makes on the device written down in order: keys, mouse moves, wheel, buttons, and each tick.
// The list is played again on the built page by a real keyboard and mouse (zz-page-half.test.mjs). No picture.
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DesktopDevice } from '../../src/capture/desktop.ts';
import { isNear, NEAR, outline, route, Walk } from './hands-walk.ts';
import { SEED } from './checks.ts';

describe('scratch: the desktop walk of the near half, written down call by call', () => {
  it('is written down', () => {
    const calls: unknown[] = [];
    const marks: unknown[] = [];
    let walk: Walk | null = null;
    let last = '';
    const proto = DesktopDevice.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
    const was = { key: proto.key, mouseMove: proto.mouseMove, wheel: proto.wheel, press: proto.press, take: proto.take };
    proto.key = function (this: unknown, code: unknown, down: unknown) { calls.push(['k', code, down ? 1 : 0]); return was.key.call(this, code, down); };
    proto.mouseMove = function (this: unknown, dx: unknown, dy: unknown) { calls.push(['m', dx, dy]); return was.mouseMove.call(this, dx, dy); };
    proto.wheel = function (this: unknown, d: unknown) { calls.push(['w', d]); return was.wheel.call(this, d); };
    proto.press = function (this: unknown, b: unknown) { calls.push(['p', b]); return was.press.call(this, b); };
    proto.take = function (this: unknown) {
      // The state before this tick: written down where the table's state changes, and every 300th tick.
      if (walk) { const s = walk.now; const at = s.walker.table.at; if (at !== last || s.tick % 300 === 0) { marks.push({ call: calls.length, tick: s.tick, at, feet: s.walker.feet.map((v) => +v.toFixed(3)), yaw: +s.walker.rig.yawDeg.toFixed(2), tools: s.walker.table.tools }); last = at; } }
      calls.push(['t']);
      return was.take.call(this);
    };
    try {
      walk = new Walk({ page: true, desk: true });
      const want = outline(walk.of);
      const stopped = walk.along(route(), () => !isNear((walk as Walk).at));
      const s = walk.now;
      marks.push({ call: calls.length, tick: s.tick, at: s.walker.table.at, feet: s.walker.feet.map((v) => +v.toFixed(3)), yaw: +s.walker.rig.yawDeg.toFixed(2), tools: s.walker.table.tools, end: true });
      mkdirSync(resolve(__dirname, '../../out/work/near/play'), { recursive: true });
      writeFileSync(resolve(__dirname, '../../out/work/near/play/desk-calls.json'), JSON.stringify({ preset: NEAR[0], seed: SEED, startTick: marks.length ? (marks[0] as { tick: number }).tick : 0, stopped, endAt: s.walker.table.at, wantAt: want.walker.at, ticks: calls.filter((c) => (c as unknown[])[0] === 't').length, calls, marks }));
      console.log('RECORD', JSON.stringify({ preset: NEAR[0], seed: SEED, stopped, endAt: s.walker.table.at, wantAt: want.walker.at, calls: calls.length, ticks: calls.filter((c) => (c as unknown[])[0] === 't').length, marks: marks.length, endTick: s.tick, unitsNear: NEAR }));
      expect(stopped).toBeNull();
      expect(s.walker.table.at).toBe(want.walker.at);
    } finally { Object.assign(proto, was); }
  }, 900000);
});
