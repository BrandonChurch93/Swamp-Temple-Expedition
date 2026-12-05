// The words that float stand over the air. The drawer lays each line of them over what the look hands to the
// frame, and for that runs the look's last pass once more over the line alone (src/core/look-hook.ts, `drawSample`).
// The look's two passes of the air, the fog of the outside (./outside.ts) and the mist of a room (./air.ts), lay
// no air in that run.

/**
 * Whether a pass of the air lays its air in the run at hand: 1 where it reads the sample's own depth, 0 where the
 * drawer runs it once more over a line of the words that float, with the line's own depth in `tDepth`'s place
 * (src/core/look-hook.ts, `drawSample`). The words in the world and their shadow stand over the air: no mist, fog
 * or haze dims the letters or lifts the dark round them (the lead's note n2730 of Dec 4, 2026, 10:17 PM MT, point
 * 2; before it each line stood in the air of its own place, the lead's ruling of Dec 3, 2026, 1:09 PM MT). `own`
 * is the sample's own depth, set where the pass is handed to the frame; the share is read each time the uniforms
 * are sent, so it holds for every run with no call of the drawer's.
 */
export function airOfTheRun(uniforms: { tDepth: { value: unknown } }): { value: number; own: unknown } {
  return {
    own: null,
    get value(): number {
      return uniforms.tDepth.value === this.own ? 1 : 0;
    },
  };
}
