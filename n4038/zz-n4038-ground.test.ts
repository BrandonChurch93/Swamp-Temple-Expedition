// Scratch, never committed (the deputy's note n4038, point 1): the sum of the table of the walk's ground, made as
// src/scenes/causeway/sample/head.test.ts makes it (its line 1321), on the head the tree stands on.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { sources, world } from './scenes/checks.ts';
import { groundText } from '../src/scenes/causeway/sample/checks.ts';

describe('n4038: the table of the walk\'s ground', () => {
  it('writes its sum', () => {
    const text = groundText(world.ground, sources.config.walk as { eyeHeightM: number; bodyWidthM: number });
    const line = `N4038 GROUND sha256 ${createHash('sha256').update(text, 'utf8').digest('hex')} (${text.length} characters; floors ${world.ground.floors.length}; solids ${(world.ground.solids as unknown[]).length})`;
    writeFileSync(resolve(process.env.N3848_OUT!, 'ground.line.txt'), `${line}\n`);
    expect(text.length).toBeGreaterThan(0);
  });
});
