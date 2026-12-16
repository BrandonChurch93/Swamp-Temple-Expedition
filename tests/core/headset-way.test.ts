// What the page says of the way a headset's session is drawn (the text HEADSET_WAY of src/capture/interface.ts,
// which info() gives out as notBuilt.headset and as the device's `way`), after the lead's ruling SS-10 of
// Dec 14, 2026, points C2 and C4: the sentence said that the grade and every pass of the look do not run in a
// session, which is true only of a page with no look. Where a look draws the sample of the flat view it draws each
// eye of a session through the same passes (src/core/standins.ts, drawEyesWithLook; src/core/renderer.ts, drawEye).
// Held here, by reading the two files and nothing else: the sentence names both cases, it no longer says the stale
// thing, the words the page's own test pins stay in it, and the drawer still has the two ways the sentence names.
// No page, no browser, no session, no picture.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..', '..');
const page = readFileSync(resolve(ROOT, 'src/capture/interface.ts'), 'utf8');
const drawer = readFileSync(resolve(ROOT, 'src/core/standins.ts'), 'utf8');
const row = page.split('\n').filter((line) => line.startsWith('const HEADSET_WAY = '));

describe('the text of the way a session is drawn (HEADSET_WAY)', () => {
  it('is one row of the page, and says what runs where a look draws and what runs where none does', () => {
    expect(row).toHaveLength(1);
    const text = row[0];
    expect(text).toContain("Where a look draws the sample of the flat view, it draws each eye of a session too: the look's own sample for the eye and the frame's last pass after it, with the look's grade");
    expect(text).toContain("Where no look draws, the grey world is drawn straight into the session's layer with no full-screen pass: no grade and no pass of a look run there.");
    expect(text).toContain('What an eye does not get there that the flat view gets: more than one sample a pixel, the shutter and the lens of a sample, what the flat view gathers over frames, and the vignette.');
  });

  it('no longer says that the grade and every pass of the look do not run in a session, nor that the grade in a session is not built', () => {
    const text = row[0];
    expect(text).not.toContain('the grade and every pass of the look do not run there');
    expect(text).not.toContain('the grade in a session');
    expect(text).toMatch(/Not built: a switch for a left-handed walker; for an eye of a session, more than one sample a pixel and what the flat view gathers over frames\.";$/);
  });

  it('keeps the words the page\'s own test reads from it (tests/core/page.test.mjs, the emulator part)', () => {
    const text = row[0];
    for (const kept of ['imports nothing of @iwsdk/core', 'through WebXR itself', "Walking and turning take a controller's sticks; bare hands reach and grab", 'installed and is not in the page', 'iwer) is a dev dependency of its own', 'no full-screen pass']) expect(text, kept).toContain(kept);
  });

  it('the drawer has the two ways the sentence names: a look that draws the sample draws the eyes, and without one the scene is drawn straight', () => {
    expect(drawer).toContain('if (this.look?.drawSample) return this.drawEyesWithLook(frame, seconds, tier, ground);');
    expect(drawer).toContain('renderer.render(this.scene, this.sessionCamera);');
  });
});
