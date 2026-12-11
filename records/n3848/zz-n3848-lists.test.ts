// A scratch proof for note n3876 (the deputy to far, Dec 10, 2026), by node only: the walk's own lists of the
// escape (src/walk/escapelists.ts) end as they did. Every list is played once; per list the ticks it ran and the
// sums (sha256) of its inputs, its events and its last state are written. The same case runs on main's head and
// on the branch's head, and the two files are compared byte for byte. Nothing is drawn. No part of the repo.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { escapeLists } from '../src/walk/escapelists.ts';
import { playList } from '../src/walk/play.ts';
import { readWalkSources } from '../src/walk/sources-node.ts';
import { makeWorld } from '../src/walk/state.ts';
import { gatherSystems } from '../src/walk/systems.ts';

const LONG_MS = 60 * 60 * 1000;
const OUT = process.env.N3848_OUT ?? resolve(__dirname, '..', 'out', 'work', 'n3848');
const ROOT = resolve(__dirname, '..');
const sum = (text: string): string => createHash('sha256').update(text).digest('hex');

describe('note n3876: the sums of the walk\'s lists of the escape', () => {
  it('plays every list and writes its sums', { timeout: LONG_MS }, () => {
    const world = makeWorld(readWalkSources(ROOT), gatherSystems());
    const lists = escapeLists(world);
    const lines: string[] = [];
    const kinds = new Map<string, number>();
    lists.forEach((l, i) => {
      const played = playList(world, l.list);
      kinds.set(l.walker, (kinds.get(l.walker) ?? 0) + 1);
      lines.push(`N3876 LIST ${i} ${l.walker}${l.room === undefined ? '' : ` room ${l.room}`}${l.place === undefined ? '' : ` place ${l.place}`}${l.share === undefined ? '' : ` share ${l.share}`}: ticks ${played.ticks}; inputs ${sum(JSON.stringify(played.inputs))}; events ${sum(JSON.stringify(played.events))} (${played.events.length}); last state ${sum(JSON.stringify(played.state))}`);
    });
    lines.push(`N3876 LISTS ${lists.length}: ${[...kinds].map(([k, n]) => `${k} ${n}`).join(', ')}; all lines sha256 ${sum(lines.join('\n'))}`);
    console.log(lines[lines.length - 1]);
    mkdirSync(OUT, { recursive: true });
    writeFileSync(resolve(OUT, 'lists.lines.txt'), `${lines.join('\n')}\n`);
    expect(lists.length).toBeGreaterThan(0);
  });
});
