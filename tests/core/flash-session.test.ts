// The set-back's sign in a session's own picture: the numbers it is handed (src/core/session-flash.ts;
// src/capture/flash.ts, FLASH_COLOUR). No page and nothing drawn here: the drawn session is read in the headset
// emulator by tests/core/flash-session-emulator.test.mjs. What is held here:
//   - the cover's colour in a session is the flat page's own: the colour the rule of `#flash` in index.html names;
//   - the cover takes no strength of its own: within 0 to 1 it is the strength it is handed, bit for bit, and the
//     strength it is handed is the walk's own count over the whole count of danger.flashSeconds;
//   - the drawer of the eyes takes the sign as its last argument and lays it with the cover of
//     src/core/session-flash.ts, and the page hands it only where the flat page is handed a strength.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FLASH_COLOUR, flashStrength } from '../../src/capture/flash.ts';
import { SESSION_PASS_FLASH, coverStrength } from '../../src/core/session-flash.ts';

const root = resolve(import.meta.dirname, '..', '..');
const read = (path: string): string => readFileSync(resolve(root, path), 'utf8');

/** The red, green and blue of 255 a colour of three or six hex digits names. */
function ofHex(hex: string): number[] {
  const digits = hex.length === 3 ? [...hex].map((d) => d + d) : [hex.slice(0, 2), hex.slice(2, 4), hex.slice(4, 6)];
  return digits.map((d) => parseInt(d, 16));
}

describe("the set-back's sign in a session: what the cover is handed", () => {
  it("has the flat page's own colour: the colour the rule of #flash in index.html names", () => {
    const rule = /#flash\s*\{([^}]*)\}/.exec(read('index.html'));
    expect(rule, 'index.html has a rule of #flash').not.toBeNull();
    const colour = /background(?:-color)?\s*:\s*#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\s*[;}]/.exec(`${rule![1]};`);
    expect(colour, 'the rule of #flash names its colour in hex').not.toBeNull();
    expect([...FLASH_COLOUR]).toEqual(ofHex(colour![1]));
  });

  it('takes no strength of its own: within 0 to 1 the cover has the strength it is handed, bit for bit, at every count of the flash', () => {
    const config = JSON.parse(read('config/showcase.json')) as { danger: { flashSeconds: number }; clock: { tickHz: number } };
    const whole = Math.round(config.danger.flashSeconds * config.clock.tickHz);
    expect(whole).toBeGreaterThan(0);
    for (let count = 0; count <= whole; count += 1) {
      const strength = flashStrength(count, whole);
      expect(coverStrength(strength), `count ${count} of ${whole}`).toBe(strength);
    }
    expect(coverStrength(flashStrength(whole, whole))).toBe(1);
    expect(coverStrength(flashStrength(0, whole))).toBe(0);
  });

  it('never stands outside 0 to 1, and is none where it is handed no number', () => {
    expect(coverStrength(2)).toBe(1);
    expect(coverStrength(-1)).toBe(0);
    expect(coverStrength(Number.NaN)).toBe(0);
    expect(coverStrength(0)).toBe(0);
  });

  it("is laid by the drawer of the eyes after them, and handed by the page only where the flat page's cover is", () => {
    const standins = read('src/core/standins.ts');
    expect(standins).toMatch(/drawInSession\([^)]*flash: SessionFlashAsk \| null = null\)/);
    expect(standins).toMatch(/this\.sessionFlash\.lay\(/);
    expect(SESSION_PASS_FLASH).toBe('flash');
    const page = read('src/capture/interface.ts');
    // One sum of the strength in the session's frame, the seam's own, under the same two conditions as the flat page's.
    expect(page).toMatch(/visitorMode && !handed\.loaded && run !== null \? \{ strength: seam!\.flash\?\.\(run\.state\) \?\? 0, colour: FLASH_COLOUR \} : null/);
    // The cover reads no count and no length of the flash itself: outside its notes it names neither.
    const code = read('src/core/session-flash.ts').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    expect(code).not.toMatch(/flashSeconds|flashTicks|tickHz/);
  });
});
