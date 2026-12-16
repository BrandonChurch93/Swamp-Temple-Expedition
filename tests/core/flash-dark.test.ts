// The colour of the set-back's sign in a headset's session (the lead's ruling SS-12 of Dec 14, 2026, point 10):
// "in a session the sign is a dip to the page's own dark, never white ... The flat page's flash stays white."
// No page and nothing drawn here: the drawn session is read in the headset emulator by
// tests/core/flash-session-emulator.test.mjs and tests/core/flash-none-emulator.test.mjs. What is held here:
//   - the session's colour (src/capture/flash.ts, SESSION_FLASH_COLOUR) is the session's own dark (the lead's
//     ruling SS-35 of Dec 15, 2026, points 2 and 3: the eye of a session covered whole is no surface of the page,
//     and its dark is the darkest there is, whatever ground the flat page keeps): no part of a pixel can be darker
//     than it, so it is no brighter in any part than the page's ground, the colour the rule of `html, body` in
//     index.html names; it is the same the dark of a start-again has (src/capture/ending.ts), and it is not the
//     flat page's colour, which stays the colour of the rule of `#flash`. The case that held it to the rule of
//     `html, body` was changed with that ruling;
//   - a dimming and never a brightening, by sums: a cover is mixed over what stands there by its strength, so a
//     part of a pixel keeps (1 - strength) of itself and takes strength of the cover's. With the dark, at every
//     strength the walk's count gives and for every value a part of a pixel can hold, the mix is no brighter than
//     the part was, and no brighter than (1 - strength) of 255. The same sums with the flat page's white brighten:
//     the reading is not blind;
//   - the drawer mixes the cover in that way and no other, and the page hands the session the dark and nowhere
//     the flat page's colour.
// NOT held here: how a dip to the dark feels in a real headset (UNKNOWN).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AGAIN_DARK_COLOUR } from '../../src/capture/ending.ts';
import { FLASH_COLOUR, SESSION_FLASH_COLOUR, flashStrength } from '../../src/capture/flash.ts';
import { sessionStrength } from '../../src/core/session-flash.ts';

const root = resolve(import.meta.dirname, '..', '..');
const read = (path: string): string => readFileSync(resolve(root, path), 'utf8');
const config = JSON.parse(read('config/showcase.json')) as { danger: { flashSeconds: number }; clock: { tickHz: number }; engine: { headsetFlashStrength01: number } };
const WHOLE = Math.round(config.danger.flashSeconds * config.clock.tickHz);

/** The red, green and blue of 255 a colour of three or six hex digits names. */
const ofHex = (hex: string): number[] => (hex.length === 3 ? [...hex].map((d) => d + d) : [hex.slice(0, 2), hex.slice(2, 4), hex.slice(4, 6)]).map((d) => parseInt(d, 16));
/** The colour a rule of index.html names as its background, in hex. */
function colourOfRule(rule: RegExp, name: string): number[] {
  const found = rule.exec(read('index.html'));
  if (!found) throw new Error(`index.html has no rule of ${name}.`);
  const colour = /background(?:-color)?\s*:\s*#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\s*[;}]/.exec(`${found[1]};`);
  if (!colour) throw new Error(`The rule of ${name} in index.html names no colour in hex.`);
  return ofHex(colour[1]);
}
/** One part of a pixel under a cover of a strength: what stands there keeps (1 - strength), the cover's part comes in at strength. */
const mixed = (part: number, cover: number, strength: number): number => (1 - strength) * part + strength * cover;

describe("the colour of the set-back's sign in a session: a dip to the session's own dark", () => {
  it("is the session's own dark: no part of a pixel can be darker than it, so it is no brighter in any part than the page's ground, the colour the rule of html, body in index.html names; the same as the dark of a start-again", () => {
    expect(SESSION_FLASH_COLOUR).toHaveLength(3);
    const ground = colourOfRule(/html,\s*body\s*\{([^}]*)\}/, 'html, body');
    for (const c of [0, 1, 2]) {
      // A part of a colour is a whole number from 0 to 255 (the lead's ruling SS-38 of Dec 15, 2026, row 5, after the
      // reader's PART 280: without this a part under 0 would pass the rows below).
      expect(Number.isInteger(SESSION_FLASH_COLOUR[c]) && SESSION_FLASH_COLOUR[c] >= 0 && SESSION_FLASH_COLOUR[c] <= 255, `part ${c} of the dark, ${SESSION_FLASH_COLOUR[c]}, is a whole number from 0 to 255`).toBe(true);
      // Every value a part of a pixel can hold, as the sums below walk them: none is under the dark's.
      for (let part = 0; part <= 255; part += 1) expect(SESSION_FLASH_COLOUR[c], `part ${c} of the dark, beside a part of ${part}`).toBeLessThanOrEqual(part);
      expect(SESSION_FLASH_COLOUR[c], `part ${c} of the dark, beside the page's ground`).toBeLessThanOrEqual(ground[c]);
    }
    expect([...SESSION_FLASH_COLOUR]).toEqual([...AGAIN_DARK_COLOUR]);
  });

  it("is not the flat page's colour, which stays the colour of the rule of #flash: darker than it in red, in green and in blue", () => {
    expect([...FLASH_COLOUR]).toEqual(colourOfRule(/#flash\s*\{([^}]*)\}/, '#flash'));
    for (const c of [0, 1, 2]) expect(SESSION_FLASH_COLOUR[c], `part ${c}`).toBeLessThan(FLASH_COLOUR[c]);
  });

  it('only dims, by sums: at every strength of the walk\'s count and for every value of a part of a pixel, the mix is no brighter than the part was and no brighter than (1 - strength) of 255', () => {
    expect(WHOLE).toBeGreaterThan(0);
    let lowered = 0;
    for (let count = 0; count <= WHOLE; count += 1) {
      const strength = sessionStrength(flashStrength(count, WHOLE), config.engine.headsetFlashStrength01);
      for (let part = 0; part <= 255; part += 1) {
        for (const c of [0, 1, 2]) {
          const now = mixed(part, SESSION_FLASH_COLOUR[c], strength);
          expect(now, `count ${count}, part ${part}`).toBeLessThanOrEqual(part);
          expect(now, `count ${count}, part ${part}`).toBeLessThanOrEqual((1 - strength) * 255);
          if (now < part) lowered += 1;
        }
      }
    }
    expect(lowered, 'a cover of some strength lowers a part that is not dark already').toBeGreaterThan(0);
    // Whole, at the frame that first shows the new place: every part of every pixel is the dark's.
    for (let part = 0; part <= 255; part += 1) for (const c of [0, 1, 2]) expect(mixed(part, SESSION_FLASH_COLOUR[c], 1)).toBe(SESSION_FLASH_COLOUR[c]);
  });

  it("the same sums with the flat page's white brighten: the bounds above tell the two apart", () => {
    for (let count = 1; count <= WHOLE; count += 1) {
      const strength = flashStrength(count, WHOLE);
      for (const c of [0, 1, 2]) {
        // Over a part that is not white already, the white only raises it.
        for (const part of [0, 100, 254]) expect(mixed(part, FLASH_COLOUR[c], strength), `count ${count}, part ${part}`).toBeGreaterThan(part);
        // And a bright part under it stands over the bound a dark cover of that strength keeps.
        expect(mixed(255, FLASH_COLOUR[c], strength), `count ${count}`).toBeGreaterThan((1 - strength) * 255);
      }
    }
  });

  it("the drawer mixes the cover over the eyes by its strength, and the page hands the session the dark and nowhere the flat page's colour", () => {
    const cover = read('src/core/session-flash.ts');
    expect(cover).toMatch(/outColor = vec4\(uColour, uStrength\);/);
    expect(cover).toMatch(/blending: THREE\.NormalBlending,/);
    const page = read('src/capture/interface.ts');
    expect(page).toMatch(/visitorMode && !handed\.loaded && run !== null \? \{ strength: sessionStrength\(seam!\.flash\?\.\(run\.state\) \?\? 0, config\.engine\.headsetFlashStrength01\), colour: SESSION_FLASH_COLOUR \} : null/);
    expect(page.replace(/SESSION_FLASH_COLOUR/g, '')).not.toMatch(/FLASH_COLOUR/);
    // The flat page's cover keeps its own rule and its own colour: src/main.ts sets its strength and names no colour of the session.
    expect(read('src/main.ts')).not.toMatch(/SESSION_FLASH_COLOUR/);
  });
});
