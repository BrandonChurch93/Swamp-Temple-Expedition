import { describe, expect, it } from 'vitest';
import { hostLines, readHost, type PolicyLike } from './host.ts';

const FEATURE = 'some-feature';
const top = {};
const page = (policy: { permissionsPolicy?: PolicyLike | null; featurePolicy?: PolicyLike | null }, self: unknown = top) => ({ self, top, document: policy });
const policy = (answer: unknown, known: string[] | null = [FEATURE, 'other']): PolicyLike => ({
  allowsFeature: (name: string) => (name === FEATURE ? answer : false),
  ...(known ? { features: () => known } : {}),
});

describe('where the page stands', () => {
  it('is the top page where window.top is the window itself, and inside a frame where it is not', () => {
    expect(readHost(page({}), FEATURE).topPage).toBe(true);
    expect(readHost(page({}, {}), FEATURE).topPage).toBe(false);
  });

  it('reads the feature from the browser: allowed, or not allowed, with where it was read', () => {
    expect(readHost(page({ featurePolicy: policy(true) }), FEATURE).xr).toEqual({ feature: FEATURE, allowed: true, says: 'allowed (read from document.featurePolicy.allowsFeature)' });
    expect(readHost(page({ featurePolicy: policy(false) }), FEATURE).xr).toEqual({ feature: FEATURE, allowed: false, says: 'not allowed (read from document.featurePolicy.allowsFeature)' });
    // The newer name is asked first where a browser has both.
    expect(readHost(page({ permissionsPolicy: policy(false), featurePolicy: policy(true) }), FEATURE).xr.says).toBe('not allowed (read from document.permissionsPolicy.allowsFeature)');
    // A policy with no list of features is asked all the same.
    expect(readHost(page({ featurePolicy: policy(true, null) }), FEATURE).xr.allowed).toBe(true);
  });

  it('says unknown, and why, where the browser gives no way to ask: nothing is guessed', () => {
    for (const none of [{}, { featurePolicy: null }, { featurePolicy: {} }]) {
      const got = readHost(page(none), FEATURE).xr;
      expect(got.allowed).toBeNull();
      expect(got.says).toMatch(/^unknown: this browser gives a page no way to ask/);
    }
  });

  it('says unknown where the browser does not know the feature, where the call fails, and where the answer is no yes or no', () => {
    expect(readHost(page({ featurePolicy: policy(false, ['other']) }), FEATURE).xr).toEqual({
      feature: FEATURE, allowed: null, says: 'unknown: this browser does not list the feature in document.featurePolicy.features(), so it has no answer about it',
    });
    const failing: PolicyLike = { allowsFeature: () => { throw new Error('refused'); } };
    expect(readHost(page({ featurePolicy: failing }), FEATURE).xr.says).toBe('unknown: document.featurePolicy.allowsFeature failed (refused)');
    expect(readHost(page({ featurePolicy: policy('yes') }), FEATURE).xr.says).toBe('unknown: document.featurePolicy.allowsFeature answered neither true nor false');
  });

  it('gives the probe two lines', () => {
    expect(hostLines(readHost(page({ featurePolicy: policy(true) }), FEATURE))).toEqual([
      'top page: yes (not inside a frame)',
      `${FEATURE} allowed to the page: allowed (read from document.featurePolicy.allowsFeature)`,
    ]);
    expect(hostLines(readHost(page({}, {}), FEATURE))[0]).toBe('top page: no (inside a frame)');
  });
});
