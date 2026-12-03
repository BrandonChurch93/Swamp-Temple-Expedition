// The width of the view (addendum 005, rule 19): the config's angle is the width, and the height follows the picture's shape.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from './config-facts.ts';
import { viewHeightDegrees } from './renderer.ts';

const ROOT = resolve(__dirname, '..', '..');
const config = readRawConfig(ROOT) as { formats: { captureFovDegrees: number; preview: { width: number; height: number } } };

describe('the angle of the view', () => {
  it('reads formats.captureFovDegrees as the width: at 16:9, 70 wide is 43.0 high, as the rule has it', () => {
    expect(viewHeightDegrees(70, 16 / 9).toFixed(1)).toBe('43.0');
  });

  it('a camera set by it is as wide as the config says, at the size of a capture and in a window of another shape', () => {
    const wide = config.formats.captureFovDegrees;
    const { width, height } = config.formats.preview;
    for (const aspect of [width / height, 4 / 3, 1, 9 / 16]) {
      const camera = new THREE.PerspectiveCamera(viewHeightDegrees(wide, aspect), aspect, 0.1, 10);
      camera.updateProjectionMatrix();
      // The edge of the picture, at the middle of its height, back in the camera's frame: its angle from straight ahead is half the width.
      const edge = new THREE.Vector3(1, 0, 0.5).applyMatrix4(camera.projectionMatrixInverse);
      expect(2 * THREE.MathUtils.radToDeg(Math.atan2(edge.x, 0 - edge.z))).toBeCloseTo(wide, 9);
      if (aspect !== 1) expect(camera.fov).not.toBeCloseTo(wide, 3);
    }
  });

  it('every camera of the engine takes its height from the one function, or from a judged view\'s own camera in the layout, and none sets it from the key', () => {
    for (const file of [['src', 'core', 'standins.ts'], ['src', 'testscene', 'index.ts'], ['tests', 'core', 'light-page', 'light-scene.ts']]) {
      const text = readFileSync(resolve(ROOT, ...file), 'utf8');
      const sets = [...text.matchAll(/camera\.fov = ([^;]+);/g)].map((m) => m[1]);
      expect(sets.length, file.join('/')).toBeGreaterThan(0);
      for (const set of sets) expect(set, file.join('/')).toMatch(/^(this\.picture\?\.viewHeightDegrees \?\? )?viewHeightDegrees\(/);
    }
  });
});
