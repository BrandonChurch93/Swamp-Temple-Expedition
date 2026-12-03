// The angle of the view. `formats.captureFovDegrees` in config/showcase.json is the WIDTH of the view
// (addendum 005, rule 19: at 16:9, 70 wide is 43.0 high). A camera of three.js is set by the height of its
// view, so every camera of the engine takes its height from this one function, and none reads the key as
// the height.
import * as THREE from 'three';

/** The height of the view in degrees, for a view `widthDegrees` wide in a picture `aspect` times as wide as it is high. */
export function viewHeightDegrees(widthDegrees: number, aspect: number): number {
  return THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(widthDegrees) / 2) / aspect));
}
