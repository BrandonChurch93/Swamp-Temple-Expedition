// SCRATCH (not committed): walk's person at the desktop beside the performer's whole take (src/walk/person.ts), with every call
// he makes on the desktop's device written down in order: keys, mouse moves, wheel, buttons, and each tick. The list is played
// again on the built page by the browser's own keyboard and mouse events (zz-page-half.test.mjs, CALLS=person-calls.json).
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DesktopDevice } from '../../src/capture/desktop.ts';
import { buildOf } from '../../src/perform/numbers.ts';
import { perform } from '../../src/perform/take.ts';
import { personFollows } from '../../src/walk/person.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';

describe('scratch: the person at the desktop beside the whole take, written down call by call', () => {
  it('is written down', () => {
    const sources = readWalkSources(resolve(__dirname, '..', '..'));
    const world = makeWorld(sources, gatherSystems());
    const performed = perform(world, buildOf(world).wholeTake, sources.config.seed);
    const calls: unknown[] = [];
    const marks: unknown[] = [];
    let last = '';
    const proto = DesktopDevice.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
    const was = { key: proto.key, mouseMove: proto.mouseMove, wheel: proto.wheel, press: proto.press, take: proto.take };
    proto.key = function (this: unknown, code: unknown, down: unknown) { calls.push(['k', code, down ? 1 : 0]); return was.key.call(this, code, down); };
    proto.mouseMove = function (this: unknown, dx: unknown, dy: unknown) { calls.push(['m', dx, dy]); return was.mouseMove.call(this, dx, dy); };
    proto.wheel = function (this: unknown, d: unknown) { calls.push(['w', d]); return was.wheel.call(this, d); };
    proto.press = function (this: unknown, b: unknown) { calls.push(['p', b]); return was.press.call(this, b); };
    proto.take = function (this: unknown) { calls.push(['t']); return was.take.call(this); };
    const setBacks: unknown[] = [];
    try {
      const run = personFollows(world, sources.config.seed, performed.list.preset, performed.played.inputs, {}, (_take, his) => {
        const s = his.state; const at = s.walker.table.at;
        for (const e of his.events) if (e.kind === 'setBack') setBacks.push({ tick: s.tick, id: (e as { id: string }).id });
        if (at !== last || s.tick % 600 === 0) { marks.push({ call: calls.length, tick: s.tick, at, feet: s.walker.feet.map((v) => +v.toFixed(3)), yaw: +s.walker.rig.yawDeg.toFixed(2), tools: s.walker.table.tools }); last = at; }
      });
      (marks[marks.length - 1] as { end?: boolean }).end = true;
      const ticks = calls.filter((c) => (c as unknown[])[0] === 't').length;
      const whole = calls.filter((c) => (c as unknown[])[0] === 'm').every((c) => Number.isInteger((c as number[])[1]) && Number.isInteger((c as number[])[2]));
      mkdirSync(resolve(__dirname, '../../out/work/near/play'), { recursive: true });
      writeFileSync(resolve(__dirname, '../../out/work/near/play/person-calls.json'), JSON.stringify({ preset: performed.list.preset, seed: sources.config.seed, endAt: run.endedIn, takeEndedIn: run.takeEndedIn, ticks, calls, marks }));
      console.log('RECORD', JSON.stringify({ preset: performed.list.preset, seed: sources.config.seed, endAt: run.endedIn, takeEndedIn: run.takeEndedIn, calls: calls.length, ticks, takeTicks: run.ticks, marks: marks.length, setBeside: run.setBeside, hisSetBacks: setBacks, refused: run.refused, mouseMovesAllWholePixels: whole }));
      expect(run.setBeside).toBe(0);
      expect(run.endedIn).toBe(run.takeEndedIn);
    } finally { Object.assign(proto, was); }
  }, 900000);
});
