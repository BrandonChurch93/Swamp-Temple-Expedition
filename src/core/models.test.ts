// The drawer of built models: where the site serves a model's file, and which files it takes.
import { describe, expect, it } from 'vitest';
import { addressOfModel, MODEL_ENDING, PUBLIC_DIR } from './models.ts';

describe('a built model\'s file', () => {
  it('is a .glb under the public folder, in plain names, and is served under the site\'s own root', () => {
    expect(addressOfModel(`${PUBLIC_DIR}/models/landing/boat${MODEL_ENDING}`)).toBe(`models/landing/boat${MODEL_ENDING}`);
    expect(addressOfModel(`${PUBLIC_DIR}/a${MODEL_ENDING}`)).toBe(`a${MODEL_ENDING}`);
    for (const file of ['', `models/boat${MODEL_ENDING}`, `${PUBLIC_DIR}/models/boat.gltf`, `${PUBLIC_DIR}/../boat${MODEL_ENDING}`, `${PUBLIC_DIR}//boat${MODEL_ENDING}`, `${PUBLIC_DIR}/.hidden${MODEL_ENDING}`, `https://elsewhere.invalid/${PUBLIC_DIR}/boat${MODEL_ENDING}`, `/${PUBLIC_DIR}/boat${MODEL_ENDING}`, `${PUBLIC_DIR}/a b${MODEL_ENDING}`]) {
      expect(addressOfModel(file), file).toBeNull();
    }
  });
});

describe('the least distance of a light from one place', () => {
  it('stands in three.js\'s light chunk once, with three\'s own line kept for a light that carries none; a chunk without that line stops in words', async () => {
    const THREE = await import('three');
    const { LEAST_DISTANCE_CHUNK, withLeastDistance } = await import('./models.ts');
    const chunk = (THREE.ShaderChunk as Record<string, string>)[LEAST_DISTANCE_CHUNK.chunk];
    // The load of the drawer's file has changed the chunk: the held fall is in it once, and three's line once, under the other branch.
    expect(chunk.split('pointLight.decay < 0.0').length - 1).toBe(1);
    expect(chunk.split(LEAST_DISTANCE_CHUNK.was).length - 1).toBe(1);
    expect(chunk.split('max( lightDistance, - pointLight.decay )').length - 1).toBe(1);
    // three's own fall stands in the chunk word for word, once (the look lays its own line into it, look_builder's mail of 12:35 AM MT, Dec 4, 2026).
    expect(chunk.split('max( pow( lightDistance, decayExponent ), 0.01 )').length - 1).toBe(1);
    // Changed once: a second pass leaves the text as it is.
    expect(withLeastDistance(chunk)).toBe(chunk);
    expect(() => withLeastDistance('void main() {}')).toThrow(/holds the line of a light from one place 0 times, not once/);
  });
});
