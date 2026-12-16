// The set-back's sign in a session's own picture (kit/02-SUBJECT.md, How danger works: "the picture flashes and the
// walker is set back"; "one short flash of the whole picture, never a strobe"). On the flat page the sign is a
// cover laid over the page (index.html, the rule of `#flash`), whose opacity the page sets to the strength it is
// handed (src/main.ts, flash). A cover of the flat page is no part of what a session draws into its layer
// (MEASURED in the emulator, tests/core/flash-session-emulator.test.mjs, red on main at 591606c92). So the drawer
// lays a cover of its own inside the session: one colour over every pixel of each eye, after the eyes are drawn,
// mixed in at the strength, which is the opacity of the flat page's cover: what stands there keeps (1 - strength)
// of itself. At strength 1 every pixel is the cover's colour; at 0 nothing is drawn at all.
// The colour in a session is the session's own dark and not the flat page's white (the lead's ruling SS-12 of
// Dec 14, 2026, point 10: a dip to the dark, never a brightening): mixed over a pixel, the dark can only lower it.
// No number of its own: the colour and the strength are handed in (src/capture/flash.ts has both, the strength
// from the walk's own count of danger.flashSeconds). The greatest strength the sign has in a session is one number
// of the config, engine.headsetFlashStrength01 (the lead's ruling SS-2 of Dec 14, 2026, 1a): the page multiplies
// the walk's strength by it (sessionStrength, below), so that at 1 the session's sign has the flat page's own strength, and
// one number eases it after a first try in a real headset with no new build. It reads no clock and no state. How it looks or feels in a
// headset is not said here: UNKNOWN on a real headset (kit/02-SUBJECT.md).
import * as THREE from 'three';

/** What the drawer is handed of the sign for one frame of a session: how strong, 0 to 1, and the cover's colour, red, green and blue of 255. */
export interface SessionFlashAsk {
  strength: number;
  colour: readonly [number, number, number];
  /** The name the pass has among the passes of the frame, where the cover is another than the set-back's sign (./ending-session.ts, the dark of a start-again); left out, SESSION_PASS_FLASH. */
  as?: string;
}

/** What a cover was laid with, as the shader was handed it: how strong, 0 to 1, and the colour, red, green and blue of 255. */
export interface SessionFlashLaid {
  strength: number;
  colour: readonly [number, number, number];
}

/** The name of the pass among the passes a frame of a session says it ran: there only in a frame the sign was laid in. */
export const SESSION_PASS_FLASH = 'flash';

const VERT = /* glsl */ `
precision highp float;
in vec3 position;
void main() {
  // The corners are given as they lie in the picture: no eye and no place moves them, so each eye is covered whole.
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAG = /* glsl */ `
precision highp float;
uniform vec3 uColour;
uniform float uStrength;
out vec4 outColor;
void main() {
  outColor = vec4(uColour, uStrength);
}
`;

/** The strength as the cover takes it: within 0 to 1, and none where it is no number. */
export function coverStrength(strength: number): number {
  return strength > 0 ? Math.min(1, strength) : 0;
}

/**
 * The strength of the sign in a session: the strength the walk's state has (0 to 1), times the greatest strength a
 * session's sign may have (engine.headsetFlashStrength01, 0 to 1). At a greatest strength of 1 it is the walk's
 * own strength, bit for bit; at 0 it is none.
 */
export function sessionStrength(strength: number, most01: number): number {
  return coverStrength(strength) * coverStrength(most01);
}

/** The cover of a session: one triangle that reaches over the whole of whatever part of the layer is drawn into. */
export class SessionFlash {
  private readonly scene = new THREE.Scene();
  private readonly material: THREE.RawShaderMaterial;
  /** What the last ask laid, as the shader was handed it; null where it laid nothing. */
  private last: SessionFlashLaid | null = null;

  constructor() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.material = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: { uColour: { value: new THREE.Vector3(1, 1, 1) }, uStrength: { value: 0 } },
      // Mixed over what stands there by its strength, as a cover of that opacity is; it reads and writes no depth.
      transparent: true,
      blending: THREE.NormalBlending,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, this.material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
  }

  /**
   * Lays the cover over the eyes of the session's layer, which is bound and holds the frame's eyes already.
   * `camera` is the session's own camera, the one the eyes were drawn with: three lays each eye's part of the
   * layer under the draw, and nothing of the camera's place reaches the cover. Nothing is cleared.
   * Answers whether anything was drawn: nothing is where the strength is none.
   */
  lay(renderer: THREE.WebGLRenderer, camera: THREE.Camera, ask: SessionFlashAsk | null): boolean {
    const strength = ask ? coverStrength(ask.strength) : 0;
    this.last = null;
    if (!ask || strength === 0) return false;
    this.material.uniforms.uColour.value.set(ask.colour[0] / 255, ask.colour[1] / 255, ask.colour[2] / 255);
    this.material.uniforms.uStrength.value = strength;
    // What is said of the cover: its strength is read back from what the shader holds, not from what was asked;
    // its colour is the one asked for.
    this.last = { strength: this.material.uniforms.uStrength.value as number, colour: [ask.colour[0], ask.colour[1], ask.colour[2]] };
    const cleared = renderer.autoClear;
    renderer.autoClear = false;
    try {
      renderer.render(this.scene, camera);
    } finally {
      renderer.autoClear = cleared;
    }
    return true;
  }

  /**
   * What the last call of lay() laid: the strength the shader was handed, 0 to 1, and the colour, red, green and
   * blue of 255. Null where that call drew nothing. A frame's report names it beside the pass (the lead's ruling
   * SS-17 of Dec 14, 2026, point 7): the colours of an eye bound a cover's strength only from one side where the
   * world behind it is dark, so the number itself is said.
   */
  get laid(): SessionFlashLaid | null {
    return this.last;
  }
}
