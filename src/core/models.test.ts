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
