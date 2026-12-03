// Where the page finds the look (src/core/look-hook.ts): `makeLook(facts)` of src/world/index.ts, made once at
// the page's start from the facts the build read by code.
import { describe, expect, it } from 'vitest';
import { gatherLook } from '../../src/capture/walked.ts';
import { MAKE_LOOK, type LookFacts, type LookHook } from '../../src/core/look-hook.ts';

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

  it('is what the repo has now: the look that stands in src/world/, or none', () => {
    const now = gatherLook({ ...FACTS, lookFile: null }, undefined);
    expect(now === null || typeof now.lights === 'function').toBe(true);
  });
});
