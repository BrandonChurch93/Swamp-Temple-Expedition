// The water that stands in a room (the flooded room): the same water as the swamp's, under a roof. The drawer
// draws its sheet as a grey stand-in; here the look draws it as water. The room is turned over at the water's
// line and drawn once into a mirror, as the outside does for the swamp; then two sheets of the look's own lie
// where the drawer's sheet lay. The first lets through what lies under the water, in the water's own hue and
// less of it the longer the way down to the bed; the second adds what the surface mirrors, by the angle of the
// eye. Every number is the look file's own (`water`): no number of the look stands here.
// What moves through this water leaves the same V of crests behind it as on the swamp's water (the tick's marks,
// `setWakes`): the crests tilt the surface, so the mirror and the share it mirrors move with them.
// Not here yet, and said so: an eye under the surface sees the drawer's sheet as before; a thing that drops into
// this water leaves no ring on it; a crest has no glint (no bright bank stands low under a roof); the net of
// light on the roof.
import * as THREE from 'three';
import type { SampleContext } from '../core/renderer.ts';
import type { WorldPicture } from '../core/standins.ts';
import type { LookNumbers } from './look.ts';
import { standInTriangles, wakeSlots, type Wake } from './outside.ts';
import { waterHue } from './surfaces.ts';

interface Box { min: readonly number[]; max: readonly number[] }

/** A room that holds water: its box, the height of its water and of its bed. */
export interface WetRoom { bounds: Box; waterY: number; bedY: number | null }

/**
 * The sheets of water of a picture that lie in a room at the height of its water: their triangles in the world's
 * frame, and the parts whose every stand-in is such a sheet (the drawer's own sheets of those parts are hidden
 * while the look draws the water). A sheet that lies outside the room's box or at another height is not the room's.
 */
export function roomSheetsOf(picture: WorldPicture, roundSides: number, room: WetRoom, nearM: number): { triangles: Float32Array; parts: string[] } {
  const triangles: number[] = [];
  const own = new Set<string>();
  const other = new Set<string>();
  const { min, max } = room.bounds;
  for (const thing of picture.things) {
    if (thing.is !== 'standin') continue;
    const sheet = thing.shape.kind === 'water' ? standInTriangles({ ...picture, things: [thing] }, roundSides).water : null;
    let inRoom = sheet !== null && sheet.length > 0;
    for (let i = 0; sheet !== null && inRoom && i < sheet.length; i += 3) {
      inRoom = sheet[i] >= min[0] - nearM && sheet[i] <= max[0] + nearM && sheet[i + 2] >= min[2] - nearM && sheet[i + 2] <= max[2] + nearM && Math.abs(sheet[i + 1] - room.waterY) < nearM;
    }
    if (sheet !== null && inRoom) {
      own.add(thing.part);
      for (const n of sheet) triangles.push(n);
    } else other.add(thing.part);
  }
  return { triangles: new Float32Array(triangles), parts: [...own].filter((part) => !other.has(part)).sort() };
}

const POOL_VERT = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

// One source for both sheets: with uAdds at 0 it gives the share of what lies under that comes through (the
// drawer multiplies what stands there by it); at 1 what the surface adds over that: the mirror, and what the water
// itself gives back of the light that falls on it (the room's shafts and the daylight the room throws back).
const poolFrag = (cones: number, wakes: number) => /* glsl */ `
uniform sampler2D tMirror;
uniform vec2 uResolution;
uniform vec3 uDeep;
uniform vec3 uHue;
uniform vec2 uFresnel;
uniform vec2 uBend;
uniform vec4 uRipple;
uniform vec4 uWakes[${wakes}];
uniform vec2 uWakeRun[${wakes}];
uniform vec4 uWake;
uniform vec2 uWakeCrest;
uniform vec2 uFade;
uniform vec4 uSee;
uniform float uAdds;
uniform vec4 uConeAt[${cones}];
uniform vec4 uConeTo[${cones}];
uniform vec3 uConeLight[${cones}];
uniform vec3 uSoft;
uniform float uDeepSun;
varying vec3 vWorld;
void main() {
  vec3 toEye = cameraPosition - vWorld;
  float dist = length(toEye);
  vec3 V = toEye / dist;
  // Two long slow swells that cross: the water of a room stands all but still.
  float turn = uRipple.w * uRipple.z * uRipple.y;
  vec2 g = uRipple.x * vec2(cos(uRipple.y * vWorld.x + turn), cos(uRipple.y * vWorld.z - turn));
  // Wakes, as the swamp's water draws them (outside.ts, waterFrag, Wakes): behind each thing that moves through
  // the water two arms of crests open as a V and fade with the way it has come; crests finer than the picture
  // can hold go out smoothly.
  vec2 dx = dFdx(vWorld.xz);
  vec2 dy = dFdy(vWorld.xz);
  for (int i = 0; i < ${wakes}; i++) {
    vec4 wake = uWakes[i];
    vec2 run = uWakeRun[i];
    if (run.x <= 0.0 || run.y <= 0.0) continue;
    vec2 off = vWorld.xz - wake.xy;
    float behind = -dot(off, wake.zw);
    if (behind <= 0.0) continue;
    vec2 aside = vec2(-wake.w, wake.z);
    float side = dot(off, aside) < 0.0 ? -1.0 : 1.0;
    vec2 out2 = side * aside * uWake.z + wake.zw * uWake.w;
    float u = dot(off, out2);
    float band = exp(-(u * u) / (uWakeCrest.y * uWakeCrest.y)) * exp(-behind / run.x) * smoothstep(0.0, uWakeCrest.x, behind);
    float fine = (abs(dx.x) + abs(dx.y) + abs(dy.x) + abs(dy.y)) * 6.2831853 / uWakeCrest.x;
    g += out2 * (uWake.y * run.y * band * cos(6.2831853 * u / uWakeCrest.x) * (1.0 - smoothstep(uFade.x, uFade.y, fine)));
  }
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  float cosV = max(dot(n, V), 0.0);
  float fres = uFresnel.x + (1.0 - uFresnel.x) * pow(1.0 - cosV, uFresnel.y);
  // The way under the surface down to the bed, bent as water bends it: the sine under the surface is the sine
  // over it times the sine of the window's edge (uSee.w is the square of that sine).
  float way = uSee.z / sqrt(1.0 - (1.0 - cosV * cosV) * uSee.w);
  vec3 through = pow(uHue, vec3(way * uSee.x)) * exp(-way * uSee.y);
  if (uAdds < 0.5) {
    gl_FragColor = vec4(through * (1.0 - fres), 1.0);
    return;
  }
  vec2 uv = gl_FragCoord.xy / uResolution + n.xz * (uBend.x / (1.0 + dist * uBend.y));
  vec3 refl = texture(tMirror, clamp(uv, vec2(0.001), vec2(0.999))).rgb;
  // The light on the water: the daylight the room throws back, whole, and of each shaft whose cone the place lies
  // in (the cone as the light itself has it: whole inside its inner angle, none outside its outer one, by how
  // steeply it falls) the share the look file gives the sun's own light in the water: stained water swallows a beam.
  vec3 light = uSoft;
  for (int i = 0; i < ${cones}; i++) {
    vec3 d = normalize(vWorld - uConeAt[i].xyz);
    light += uConeLight[i] * (uDeepSun * smoothstep(uConeAt[i].w, uConeTo[i].w, dot(d, uConeTo[i].xyz)) * max(-d.y, 0.0));
  }
  // What the water gives back of it, as the swamp's water does: its own dark colour as a share of the light on
  // it, spread as a matte surface spreads it (the share of a half sphere: one over pi), less where the bed shows through.
  float kept = (through.r + through.g + through.b) / 3.0;
  gl_FragColor = vec4(refl * fres + uDeep * light * (0.3183098862 * (1.0 - fres) * (1.0 - kept)), 1.0);
}
`;

/** The hue the water lays on what is seen through it: the water's own dark colour over its largest share. */
export function poolHue(deep: readonly number[]): [number, number, number] {
  return waterHue(deep);
}

/** The share of what lies under the water that comes through to an eye straight over it, red, green and blue: the shader's own sum at a square look. */
export function poolThrough(water: LookNumbers['water'], depthM: number): [number, number, number] {
  const hue = poolHue(water.deepColour);
  const fade = Math.exp(-depthM / water.murkSightM);
  return [hue[0] ** (depthM / water.seeIntoM) * fade, hue[1] ** (depthM / water.seeIntoM) * fade, hue[2] ** (depthM / water.seeIntoM) * fade];
}

/** The light that falls on a room's water: the shafts' cones and the daylight the room throws back, as the inside's rig has them at the sample. */
/** What the surfaces know of how deep an eye sees into water: by it a thing under a water line loses its light on its own. */
export interface UnderPass { uLookSee: { value: number } }

export interface PoolLights { cones: readonly THREE.SpotLight[]; soft: THREE.HemisphereLight }

/** The water of a room, drawn for one sample of the inside. */
export class RoomWater {
  /** The two sheets, in the order they are drawn: what comes through, then what the surface adds. */
  readonly sheets = new THREE.Group();
  readonly under: THREE.ShaderMaterial;
  readonly over: THREE.ShaderMaterial;
  private readonly clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  private readonly turned = new THREE.Matrix4();
  private mirror: THREE.WebGLRenderTarget | null = null;
  private key = '';
  private parts: ReadonlySet<string> = new Set();
  private count = 0;

  /** How many cones the sheets can take: one at least, since a list in a shader cannot be empty. */
  private readonly cones: number;
  /** How many wakes the sheets can take: the look file's own count for the water, one at least. */
  private readonly wakes: number;

  constructor(private readonly look: LookNumbers, private readonly roundSides: number, cones: number) {
    const w = look.water;
    this.cones = Math.max(1, cones);
    this.wakes = Math.max(1, w.wakeMax);
    const half = (w.wakeHalfAngleDeg * Math.PI) / 180;
    const four = () => Array.from({ length: this.cones }, () => new THREE.Vector4());
    const hue = poolHue(w.deepColour);
    const shared = {
      tMirror: { value: null as THREE.Texture | null }, uResolution: { value: new THREE.Vector2(1, 1) },
      uDeep: { value: new THREE.Vector3(w.deepColour[0], w.deepColour[1], w.deepColour[2]) }, uHue: { value: new THREE.Vector3(hue[0], hue[1], hue[2]) },
      uFresnel: { value: new THREE.Vector2(w.fresnelFloor01, w.fresnelPower) }, uBend: { value: new THREE.Vector2(w.rippleBend, w.bendFadePerM) },
      // The slope of a swell, its turn for each metre (the longest of the file's ripples), its speed (the slowest), and the time.
      uRipple: { value: new THREE.Vector4(w.rippleSlope, (2 * Math.PI) / w.rippleLengthM[1], w.rippleSpeedMps[0], 0) },
      // The wakes, by the same numbers as the swamp's water has them: each wake's place and heading, its run (the
      // arms' length, the strength); the opening's tangent, the crests' slope, the opening's cosine and sine; the
      // crests' width and the half width of their band; where a crest too fine for the picture goes out.
      uWakes: { value: Array.from({ length: this.wakes }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uWakeRun: { value: Array.from({ length: this.wakes }, () => new THREE.Vector2(0, 0)) },
      uWake: { value: new THREE.Vector4(Math.tan(half), w.wakeSlope, Math.cos(half), Math.sin(half)) },
      uWakeCrest: { value: new THREE.Vector2(w.wakeCrestWidthM, (w.wakeCrests * w.wakeCrestWidthM) / 2) },
      uFade: { value: new THREE.Vector2(...w.rippleFade) },
      // Under the surface: the length of water that lays its hue on a thing once, the length of sight in it, the
      // depth of the bed, and the square of the sine of the window's edge.
      uSee: { value: new THREE.Vector4(1 / w.seeIntoM, 1 / w.murkSightM, 0, 1 - w.underWindowCos * w.underWindowCos) },
      // The room's light at the sample: each cone's place and the cosine of its outer angle, its way and the cosine
      // of its inner angle, its light; and the daylight the room throws back from above.
      uConeAt: { value: four() }, uConeTo: { value: four() }, uConeLight: { value: Array.from({ length: this.cones }, () => new THREE.Vector3()) },
      uSoft: { value: new THREE.Vector3() }, uDeepSun: { value: w.deepSun01 },
    };
    const sheet = (adds: boolean): THREE.ShaderMaterial => new THREE.ShaderMaterial({
      vertexShader: POOL_VERT, fragmentShader: poolFrag(this.cones, this.wakes), fog: false, side: THREE.DoubleSide, transparent: true, depthWrite: adds,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
      // What comes through: what stands there times the share. What the surface adds: laid on top of that.
      blendSrc: adds ? THREE.OneFactor : THREE.ZeroFactor, blendDst: adds ? THREE.OneFactor : THREE.SrcColorFactor,
      blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      uniforms: { ...shared, uAdds: { value: adds ? 1 : 0 } },
    });
    this.under = sheet(false);
    this.over = sheet(true);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3));
    [this.under, this.over].forEach((material, i) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      // Before every other thing that lets light through, and in this order: a web or a flame over the water is laid over it.
      mesh.renderOrder = i - 2;
      this.sheets.add(mesh);
    });
    this.sheets.name = 'the water of a room';
  }

  /**
   * Hands the wakes of the water at this tick, as the swamp's water takes them: of the marks handed in the first
   * `water.wakeMax`, the strongest first. A mark that stands still or has no strength draws nothing.
   */
  setWakes(wakes: readonly Wake[]): void {
    const at = this.over.uniforms.uWakes.value as THREE.Vector4[];
    const run = this.over.uniforms.uWakeRun.value as THREE.Vector2[];
    wakeSlots(wakes, at.length, this.look.water.wakeLifeSeconds).forEach((slot, i) => {
      at[i].set(...slot.at);
      run[i].set(...slot.run);
    });
  }

  /** Takes the room's sheets from a tick's picture. True where the room has water to draw. */
  set(picture: WorldPicture, room: WetRoom): boolean {
    const key = JSON.stringify([room, picture.things.filter((thing) => thing.is === 'standin' && thing.shape.kind === 'water')]);
    if (key !== this.key) {
      this.key = key;
      const { triangles, parts } = roomSheetsOf(picture, this.roundSides, room, this.look.water.mirrorKeepUnderM);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(triangles, 3));
      for (const child of this.sheets.children) {
        const mesh = child as THREE.Mesh;
        if (mesh.geometry !== geometry) mesh.geometry.dispose();
        mesh.geometry = geometry;
      }
      this.parts = new Set(parts);
      this.count = triangles.length / 9;
    }
    return this.count > 0 && this.parts.size > 0;
  }

  /**
   * Draws the room's mirror and lays the water's sheets into the group for one sample; hands back what puts the
   * group as it was. The drawer's own sheets of the room's water are hidden for the sample. The group is turned
   * over at the water's line for the mirror alone, its lights with it, and stands as it stood when this returns.
   * For the picture itself the surfaces lose no light of their own under the water's line (`pass`): the first
   * sheet lays the water's hue and its loss on what stands under it, and the loss is not to be taken twice.
   */
  begin(ctx: SampleContext, group: THREE.Object3D, room: WetRoom, lights: PoolLights, pass: UnderPass): () => void {
    const r = ctx.frame.renderer;
    const w = this.look.water;
    const hidden: THREE.Object3D[] = [];
    group.traverse((o) => {
      const data = o.userData as { standIn?: unknown; part?: unknown };
      if (data.standIn === true && typeof data.part === 'string' && this.parts.has(data.part) && o.visible) {
        o.visible = false;
        hidden.push(o);
      }
    });
    const mw = Math.max(8, Math.round(ctx.width * w.mirrorScale01));
    const mh = Math.max(8, Math.round(ctx.height * w.mirrorScale01));
    if (!this.mirror || this.mirror.width !== mw || this.mirror.height !== mh) {
      this.mirror?.dispose();
      this.mirror = new THREE.WebGLRenderTarget(mw, mh, {
        type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
        generateMipmaps: false, depthBuffer: true, stencilBuffer: false, colorSpace: THREE.NoColorSpace,
      });
    }
    // The mirror keeps what stands over the water, and a little under it, so no gap opens at a waterline.
    this.clip.constant = room.waterY + w.mirrorKeepUnderM;
    this.turned.makeScale(1, -1, 1).setPosition(0, 2 * room.waterY, 0);
    const was = group.matrix.clone();
    const auto = group.matrixAutoUpdate;
    const planes = r.clippingPlanes;
    group.matrixAutoUpdate = false;
    group.matrix.premultiply(this.turned);
    group.updateMatrixWorld(true);
    try {
      r.clippingPlanes = [this.clip];
      r.setRenderTarget(this.mirror);
      r.setClearColor(0x000000, 1);
      r.clear();
      r.render(group, ctx.camera);
    } catch (e) {
      // A draw that breaks leaves the drawer's sheets shown, as they were.
      for (const o of hidden) o.visible = true;
      throw e;
    } finally {
      r.clippingPlanes = planes;
      group.matrix.copy(was);
      group.matrixAutoUpdate = auto;
      group.updateMatrixWorld(true);
    }
    const u = this.over.uniforms;
    u.tMirror.value = this.mirror.texture;
    (u.uResolution.value as THREE.Vector2).set(ctx.width, ctx.height);
    (u.uRipple.value as THREE.Vector4).w = ctx.time;
    (u.uSee.value as THREE.Vector4).z = room.bedY === null ? 0 : Math.max(0, room.waterY - room.bedY);
    // The light as the rig has it for this sample (a group shown alone has the others at nothing).
    const at = new THREE.Vector3();
    const to = new THREE.Vector3();
    for (let i = 0; i < this.cones; i += 1) {
      const cone = lights.cones[i];
      const on = cone !== undefined && cone.visible ? cone.intensity : 0;
      if (cone !== undefined) {
        cone.getWorldPosition(at);
        cone.target.getWorldPosition(to).sub(at).normalize();
        (u.uConeAt.value as THREE.Vector4[])[i].set(at.x, at.y, at.z, Math.cos(cone.angle));
        (u.uConeTo.value as THREE.Vector4[])[i].set(to.x, to.y, to.z, Math.cos(cone.angle * (1 - cone.penumbra)));
      }
      (u.uConeLight.value as THREE.Vector3[])[i].set(cone ? cone.color.r * on : 0, cone ? cone.color.g * on : 0, cone ? cone.color.b * on : 0);
    }
    const soft = lights.soft.visible ? lights.soft.intensity : 0;
    (u.uSoft.value as THREE.Vector3).set(lights.soft.color.r * soft, lights.soft.color.g * soft, lights.soft.color.b * soft);
    group.add(this.sheets);
    const seen = pass.uLookSee.value;
    pass.uLookSee.value = Number.MAX_SAFE_INTEGER;
    return () => {
      pass.uLookSee.value = seen;
      group.remove(this.sheets);
      for (const o of hidden) o.visible = true;
    };
  }
}
