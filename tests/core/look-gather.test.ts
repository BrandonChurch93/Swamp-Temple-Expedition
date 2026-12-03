// Where the page finds the look (src/core/look-hook.ts): `makeLook(facts)` of src/world/index.ts, made once at
// the page's start from the facts the build read by code.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { gatherLook } from '../../src/capture/walked.ts';
import { MAKE_LOOK, type LookFacts, type LookHook } from '../../src/core/look-hook.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const FACTS: LookFacts = { config: { look: { lightGroups: ['a', 'b'] } }, layout: { areas: [] }, inventory: {}, lookFile: { exposure: 1 } };

describe('the look of the world, as the page finds it', () => {
  it('is made from its facts by the function the folder exports, and is none while the folder exports none', () => {
    const handed: LookFacts[] = [];
    const look: LookHook = { lights: () => ({}) };
    const got = gatherLook(FACTS, { '../world/index.ts': { [MAKE_LOOK]: (facts: LookFacts) => (handed.push(facts), look) } });
    expect(got).toBe(look);
    expect(handed).toEqual([FACTS]);
    expect(gatherLook(FACTS, {})).toBeNull();
    expect(gatherLook(FACTS, { '../world/index.ts': {} })).toBeNull();
  });

  it('refuses in words a look that is no look, and lets the look\'s own refusal of its file through', () => {
    expect(() => gatherLook(FACTS, { '../world/index.ts': { [MAKE_LOOK]: 3 as never } })).toThrow(/src\/world\/index\.ts exports a `makeLook` that is no function/);
    expect(() => gatherLook(FACTS, { '../world/index.ts': { [MAKE_LOOK]: () => ({}) as never } })).toThrow(/gives a look with no `lights`/);
    expect(() => gatherLook(FACTS, { '../world/index.ts': { [MAKE_LOOK]: () => { throw new Error('the look file has no key `fog`'); } } })).toThrow(/the look file has no key `fog`/);
  });

  it('is what the repo has now: the look that stands in src/world/, made from the repo\'s own facts, or none', () => {
    // The facts as the build reads them: the config whole (the page carries a cut of it), the two world files, and the file `look.file` names.
    const read = (...parts: string[]): unknown => JSON.parse(readFileSync(resolve(ROOT, ...parts), 'utf8'));
    const config = read('config', 'showcase.json') as { look: { file: string } };
    const file = resolve(ROOT, config.look.file);
    const facts: LookFacts = { config: config as unknown as Record<string, unknown>, layout: read('world', 'layout.json'), inventory: read('world', 'inventory.json'), lookFile: existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null };
    const now = gatherLook(facts, undefined);
    expect(now === null || typeof now.lights === 'function').toBe(true);
  });
});
