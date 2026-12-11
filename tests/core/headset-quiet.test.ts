// A quiet headset probe (the deputy's note n3833 of Dec 10, 2026, 2). The address the site is shown at lies
// inside a frame whose policy does not allow the feature a headset session needs (host.xrCheck of the config).
// Asking the browser there whether it offers a session makes the browser write an error into the console
// ("Permissions policy violation: xr-spatial-tracking is not allowed in this document."). The page already
// reads the policy's own answer without a sound (src/capture/host.ts, readHost). So: where that answer is
// "not allowed", the browser is not asked and no session is offered; where it is "allowed" or cannot be read,
// the browser is asked as before.
//
// What is read here, by name: `sessionOffered` of src/capture/headset.ts, `readHost` of src/capture/host.ts, the
// config's `host.xrCheck`, and the one line of src/capture/interface.ts that hands the one to the other.
// No page, no browser, no session: navigator.xr is a stand-in that counts how often it is asked.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { sessionOffered } from '../../src/capture/headset.ts';
import { readHost } from '../../src/capture/host.ts';

const ROOT = resolve(__dirname, '..', '..');
const FEATURE = (readRawConfig(ROOT) as { host: { xrCheck: string } }).host.xrCheck;
const before = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
let asked: string[] = [];
let answer: () => Promise<boolean> = async () => true;

beforeEach(() => {
  asked = [];
  answer = async () => true;
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { xr: { isSessionSupported: (mode: string) => { asked.push(mode); return answer(); } } } });
});
afterEach(() => {
  if (before) Object.defineProperty(globalThis, 'navigator', before);
  else delete (globalThis as { navigator?: unknown }).navigator;
});

/** A document whose policy answers so about the feature. */
const doc = (allows: boolean) => ({ permissionsPolicy: { features: () => [FEATURE], allowsFeature: (name: string) => name === FEATURE && allows } });

describe('a quiet headset probe', () => {
  it('does not ask the browser where the page is told the feature is not allowed, and offers no session', async () => {
    expect(await sessionOffered(false)).toBe(false);
    expect(asked).toEqual([]);
  });

  it('asks the browser as before where the feature is allowed, where the answer could not be read, and where none is handed', async () => {
    expect(await sessionOffered(true)).toBe(true);
    expect(await sessionOffered(null)).toBe(true);
    expect(await sessionOffered()).toBe(true);
    expect(asked.length).toBe(3);
    answer = async () => false;
    expect(await sessionOffered(true)).toBe(false);
    answer = async () => { throw new Error('refused'); };
    expect(await sessionOffered(true)).toBe(false);
    expect(asked.length).toBe(5);
  });

  it('inside a frame whose policy refuses the feature, the page reads "not allowed" and the browser is never asked', async () => {
    const inFrame = readHost({ self: {}, top: {}, document: doc(false) }, FEATURE);
    expect(inFrame.topPage).toBe(false);
    expect(inFrame.xr.allowed).toBe(false);
    expect(await sessionOffered(inFrame.xr.allowed)).toBe(false);
    expect(asked).toEqual([]);
    const top = {};
    const atTop = readHost({ self: top, top, document: doc(true) }, FEATURE);
    expect(atTop.xr.allowed).toBe(true);
    expect(await sessionOffered(atTop.xr.allowed)).toBe(true);
    expect(asked.length).toBe(1);
  });

  it('the page hands the policy\'s answer to the probe: one line of src/capture/interface.ts', () => {
    const text = readFileSync(resolve(ROOT, 'src/capture/interface.ts'), 'utf8');
    expect(text).toContain('sessionOffered(host().xr.allowed)');
    expect(text).not.toContain('sessionOffered()');
  });
});
