// A count of pixels by drawing: a caller draws its things white and black into a target of this file's own,
// one sample through the middle of each pixel, and the white is counted. The picture the page holds is not
// touched. It stands apart from the drawer of stand-ins, which holds no surface of its own to draw into
// (tests/core/standins.test.ts).
import * as THREE from 'three';

/** White or black and nothing between: the half of a byte parts them. */
const HALF_OF_A_BYTE = 127;

/** Draws through `draw` into a target of this size, cleared black, and answers how many of its pixels are white. */
export function countWhite(renderer: THREE.WebGLRenderer, width: number, height: number, draw: () => void): number {
  const target = new THREE.WebGLRenderTarget(width, height, { depthBuffer: true });
  const before = renderer.getRenderTarget();
  try {
    renderer.setRenderTarget(target);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    draw();
    const rgba = new Uint8Array(width * height * 4);
    renderer.readRenderTargetPixels(target, 0, 0, width, height, rgba);
    let count = 0;
    for (let i = 0; i < rgba.length; i += 4) if (rgba[i] > HALF_OF_A_BYTE) count += 1;
    return count;
  } finally {
    renderer.setRenderTarget(before);
    target.dispose();
  }
}
