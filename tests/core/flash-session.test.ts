// The set-back's sign in a session's own picture: the numbers it is handed (src/core/session-flash.ts;
// src/capture/flash.ts, FLASH_COLOUR and SESSION_FLASH_COLOUR). No page and nothing drawn here: the drawn session
// is read in the headset emulator by tests/core/flash-session-emulator.test.mjs. What is held here:
//   - the flat page's cover has the flat page's own colour, the colour the rule of `#flash` in index.html names
//     (FLASH_COLOUR); a session's cover is not that colour but the session's own dark (SESSION_FLASH_COLOUR; the
//     lead's ruling SS-12 of Dec 14, 2026, point 10: "in a session the sign is a dip to the page's own dark, never
//     white"; the lead's rulings SS-35 of Dec 15, 2026, point 2, and SS-38, row 4: the dark is the session's
//     own, the darkest there is, whatever ground the flat page keeps), and that it is that dark is held by
//     tests/core/flash-dark.test.ts. The words of this header and the name of the first case were corrected to
//     say so (the lead's SS-14 of Dec 14, 2026, point 2, and SS-38: words alone, no body of a case changed);
//   - the cover takes no strength of its own: within 0 to 1 it is the strength it is handed, bit for bit, and the
//     strength it is handed is the walk's own count over the whole count of danger.flashSeconds;
//   - the greatest strength of the sign in a session is one key of the config, engine.headsetFlashStrength01 (the
//     lead's ruling SS-2 of Dec 14, 2026, 1a), set to 1 today: the walk's strength is multiplied by it, so that at 1
//     the session's sign has the flat page's own strength, bit for bit, at every count; lower, it is as much weaker;
//     at 0, none;
//   - the drawer of the eyes takes the sign as its last argument and lays it with the cover of
//     src/core/session-flash.ts, and the page hands it only where the flat page is handed a strength.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FLASH_COLOUR, flashStrength } from '../../src/capture/flash.ts';
import { SESSION_PASS_FLASH, coverStrength, sessionStrength } from '../../src/core/session-flash.ts';

const root = resolve(import.meta.dirname, '..', '..');
const read = (path: string): string => readFileSync(resolve(root, path), 'utf8');

/** The red, green and blue of 255 a colour of three or six hex digits names. */
function ofHex(hex: string): number[] {
  const digits = hex.length === 3 ? [...hex].map((d) => d + d) : [hex.slice(0, 2), hex.slice(2, 4), hex.slice(4, 6)];
  return digits.map((d) => parseInt(d, 16));
}

describe("the set-back's sign in a session: what the cover is handed", () => {
  it("on the flat page has the flat page's own colour, the colour the rule of #flash in index.html names; a session's cover is the session's own dark instead, which tests/core/flash-dark.test.ts holds", () => {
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

  it("has its greatest strength from one key of the config, engine.headsetFlashStrength01, set to 1 today: at 1 the session's sign is the flat page's own, bit for bit, at every count; lower it is as much weaker; at 0 there is none", () => {
    const config = JSON.parse(read('config/showcase.json')) as { danger: { flashSeconds: number }; clock: { tickHz: number }; engine: Record<string, unknown> };
    const most = config.engine.headsetFlashStrength01;
    expect(most, 'the key is 1 today: the session\'s sign is the flat page\'s own').toBe(1);
    expect(config.engine.headsetFlashStrength01Note, 'the key has its note').toEqual(expect.any(String));
    const whole = Math.round(config.danger.flashSeconds * config.clock.tickHz);
    for (let count = 0; count <= whole; count += 1) {
      const strength = flashStrength(count, whole);
      // With the config's number as it stands today, the session's strength is the flat page's own.
      expect(sessionStrength(strength, most as number), `count ${count} of ${whole}, the config's number`).toBe(strength);
      // Eased: as much weaker at every count, never stronger than the key, and none at 0.
      for (const eased of [0.75, 0.5, 0.25]) {
        expect(sessionStrength(strength, eased), `count ${count} of ${whole}, eased to ${eased}`).toBe(strength * eased);
        expect(sessionStrength(strength, eased)).toBeLessThanOrEqual(eased);
      }
      expect(sessionStrength(strength, 0)).toBe(0);
    }
    // A number outside 0 to 1 eases nothing past the flat page's own, and none where it is no number.
    expect(sessionStrength(1, 2)).toBe(1);
    expect(sessionStrength(1, -1)).toBe(0);
    expect(sessionStrength(1, Number.NaN)).toBe(0);
    // The page reads the key: it is in the cut of the config the page carries.
    expect(read('src/core/page-config.ts')).toMatch(/'engine\.headsetFlashStrength01': 'number'/);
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
    expect(page).toMatch(/visitorMode && !handed\.loaded && run !== null \? \{ strength: sessionStrength\(seam!\.flash\?\.\(run\.state\) \?\? 0, config\.engine\.headsetFlashStrength01\), colour: SESSION_FLASH_COLOUR \} : null/);
    // The key is read in the session's frame alone: the flat page's cover does not read it.
    expect(page.match(/headsetFlashStrength01/g)?.length).toBe(2);
    expect(read('src/main.ts')).not.toMatch(/headsetFlashStrength01/);
    expect(read('src/capture/flash.ts')).not.toMatch(/headsetFlashStrength01/);
    // The cover reads no count and no length of the flash itself: outside its notes it names neither.
    const code = read('src/core/session-flash.ts').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    expect(code).not.toMatch(/flashSeconds|flashTicks|tickHz/);
  });
});
