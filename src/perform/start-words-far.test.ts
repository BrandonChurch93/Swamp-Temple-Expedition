// A RED CASE, written on the deputy's note n4134 (the lead's item of Dec 11, 2026, 7:22 AM MT), mended by no one here.
// IT SETS A RULE THE KIT DOES NOT STATE and waits on its branch for the lead's ruling; it stands in no list.
//
// What was found on the built page of main 2ef19f1c0, by code (the page's own `showcase.state()`, no picture):
// at load, while the boat still glides in (`landing.boat`, tick 36), the two start messages already show, about
// 10.3 m from the walker's eyes: "Take the machete." and "Take the lantern.". A line is sized to be read at
// `messages.readDistanceM` (1.5 m); from the boat its capital is about 3 pixels high on a window 1280 wide.
// These are the two tiny labels a look at the page names in the scene.
//
// What this case holds: a message that shows is drawn large enough to be read on the desktop, by the one dated
// measure the repo has of that: the smallest capital of the 26 desktop readings of the words, 19.2144 pixels at
// 1280 by 720 (src/core/letters.test.ts, SMALLEST_DESKTOP_CAPITAL_PX; hands, Dec 9, 2026). The capital's pixels
// are reckoned as the page reckons them (src/capture/interface.ts, `info().words.capitalPxAtReadDistance`): the
// letter's height over the distance from the eyes, at the capture's field of view, on the preview's width.
// NOT held here: the headset's view, the colour or the contrast of the words, any picture.
import { describe, expect, it } from 'vitest';
import { handsOf } from '../hands/shapes.ts';
import { makeState, stepState, stillInputs } from '../walk/state.ts';
import { ROOT } from '../hands/testing.ts';
import { worldOf } from './perform-node.ts';

/** The smallest capital of the desktop readings of the words, in pixels at 1280 wide: copied from src/core/letters.test.ts (a dated measure of hands, Dec 9, 2026). */
const SMALLEST_DESKTOP_CAPITAL_PX = 19.2144;
/** The tick the page of 2ef19f1c0 stood at when its state was read (gates of perform, Dec 11, 2026). */
const TICKS = 36;

describe('the start messages, seen from the boat as the page loads', () => {
  it('no message shows smaller than the smallest capital the desktop readings hold', () => {
    const world = worldOf(ROOT);
    const config = world.sources.config as unknown as { seed: number; formats: { captureFovDegrees: number; preview: { width: number } } };
    let state = makeState(world, config.seed, 'start');
    for (let i = 0; i < TICKS; i += 1) state = stepState(world, state, stillInputs(world)).state;
    const eyes = state.walker.head.p;
    const shown = handsOf(state).messages.filter((m) => m.showing && m.at !== null);
    const read = shown.map((m) => {
      const at = m.at as [number, number, number];
      const awayM = Math.hypot(at[0] - eyes[0], at[1] - eyes[1], at[2] - eyes[2]);
      const capitalPx = (m.letterHeightM * config.formats.preview.width) / (2 * awayM * Math.tan((config.formats.captureFovDegrees * Math.PI) / 360));
      return { id: m.id, text: m.text, at: state.walker.table.at, awayM: Number(awayM.toFixed(2)), capitalPx: Number(capitalPx.toFixed(2)) };
    });
    // Named so that the fault line says which words, from how far and how small.
    expect(read.filter((r) => r.capitalPx < SMALLEST_DESKTOP_CAPITAL_PX), `the messages that show at tick ${TICKS}: ${JSON.stringify(read)}`).toEqual([]);
  });
});
