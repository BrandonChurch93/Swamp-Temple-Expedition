// A scratch proof for note n3848 (the deputy to far, Dec 10, 2026, 6:19 PM MT), by node only: the kept take is
// the same before and after the mend of the escape's water. The performer's whole take is played once; the sums
// (sha256) of its inputs, of every tick's events, of the escape's slot at every tick and of the last state are
// written. The same case runs on the tree before the mend and after it. Nothing is drawn. No part of the repo.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildOf } from '../src/perform/numbers.ts';
import { perform } from '../src/perform/take.ts';
import type { Performer } from '../src/perform/performer.ts';
import { readWalkSources } from '../src/walk/sources-node.ts';
import { makeWorld } from '../src/walk/state.ts';
import { gatherSystems } from '../src/walk/systems.ts';

const LONG_MS = 60 * 60 * 1000;
const OUT = process.env.N3848_OUT ?? resolve(__dirname, '..', 'out', 'work', 'n3848');
const ROOT = resolve(__dirname, '..');
const lines: string[] = [];
const say = (line: string): void => { lines.push(line); console.log(line); };
const sum = (text: string): string => createHash('sha256').update(text).digest('hex');

describe('note n3848: the sums of the kept take', () => {
  it('plays the whole take and writes its sums', { timeout: LONG_MS }, () => {
    const sources = readWalkSources(ROOT);
    const cfg = sources.config as unknown as { seed: number };
    const world = makeWorld(sources as Parameters<typeof makeWorld>[0], gatherSystems());
    let him: Performer | null = null;
    const slots = createHash('sha256');
    const states = createHash('sha256');
    let ticks = 0;
    const watch = (_was: unknown, _inputs: unknown, state: unknown): void => {
      const s = state as { slots: Record<string, unknown>; walker: unknown };
      slots.update(JSON.stringify(s.slots.escape ?? null));
      states.update(JSON.stringify(s.walker));
      ticks += 1;
    };
    const told = perform(world, buildOf(world).wholeTake, cfg.seed, watch as never, (p) => { him = p; }).told as { acts: number; of: number; endedIn: string } | null;
    const p = him as unknown as Performer;
    const events = p.events as unknown as { kind: string }[];
    say(`N3848 SUMS ticks ${p.inputs.length} (watched ${ticks}); acts ${told?.acts} of ${told?.of}; ended in \`${told?.endedIn}\`; set-backs ${events.filter((e) => e.kind === 'setBack').length}`);
    say(`N3848 SUMS inputs sha256 ${sum(JSON.stringify(p.inputs))}`);
    say(`N3848 SUMS events sha256 ${sum(JSON.stringify(p.events))} (${events.length} events)`);
    say(`N3848 SUMS the escape's slot at every tick sha256 ${slots.digest('hex')}`);
    say(`N3848 SUMS the walker at every tick sha256 ${states.digest('hex')}`);
    say(`N3848 SUMS the last state sha256 ${sum(JSON.stringify(p.state))}`);
    mkdirSync(OUT, { recursive: true });
    writeFileSync(resolve(OUT, 'sums.lines.txt'), `${lines.join('\n')}\n`);
    expect(told?.acts).toBe(told?.of);
  });
});
