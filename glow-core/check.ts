// One check in a real WebGL context: the surface's shader with the key glowCore01 compiles and links, and the glow is
// pale at the middle of a ball and the row's colour at its edge. The key is set in a copy of the look in the page's
// memory alone; no file is changed. The glow is set low in that copy so that no share clips at 255.
import * as THREE from 'three';
import { readLook } from '/src/world/look.ts';
import { surfaceMaterial } from '/src/world/surfaces.ts';
const out: Record<string, unknown> = { errors: [] as string[] };
try {
  const raw = await (await fetch('/config/look.json')).json();
  const layout = await (await fetch('/world/layout.json')).json();
  const areaIds = layout.areas.map((a: { id: string | number }) => String(a.id));
  const groups = ['sun', 'sky', 'openings', 'lantern', 'dusk'];
  const canvas = document.getElementById('c') as HTMLCanvasElement;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.debug.checkShaderErrors = true;
  renderer.debug.onShaderError = (gl, program, vs, fs) => { (out.errors as string[]).push(`VS: ${gl.getShaderInfoLog(vs)} FS: ${gl.getShaderInfoLog(fs)} PROGRAM: ${gl.getProgramInfoLog(program)}`); };
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  out.gl = renderer.getContext().getParameter(renderer.getContext().VERSION);
  const pass = { uLookWaterY: { value: -100 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
  const draw = (core: number | null) => {
    const copy = JSON.parse(JSON.stringify(raw));
    const row = copy.surfaces.byName['lantern-flame'];
    row.glow = 0.8;
    if (core !== null) { row.glowCore01 = core; row.glowCore01Note = 'A number of the check.'; }
    const look = readLook(copy, groups, areaIds);
    const material = surfaceMaterial('lantern-flame', look, { seed: 1936, waterY: -100, pass }, 'attribute');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0, 0, 0);
    const ball = new THREE.SphereGeometry(1, 96, 64);
    ball.setAttribute('aLookGrain', new THREE.BufferAttribute(new Float32Array(ball.attributes.position.count * 3).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    scene.add(new THREE.Mesh(ball, material));
    const lamp = new THREE.PointLight(0xffffff, 0); lamp.position.set(0, 0, 3); scene.add(lamp);
    const sun = new THREE.DirectionalLight(0xffffff, 0); scene.add(sun);
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50); camera.position.set(0, 0, 8); camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    const gl = renderer.getContext();
    const at = (x: number, y: number) => { const p = new Uint8Array(4); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); return [p[0], p[1], p[2]]; };
    // The ball's middle, a point half way out, a point near its edge (the ball spans about 46 pixels from the middle), and the ground beside it.
    return { key: material.customProgramCacheKey(), middle: at(100, 100), half: at(123, 100), edge: at(145, 100), beside: at(199, 199), emissive: material.emissive.toArray(), intensity: material.emissiveIntensity };
  };
  out.without = draw(null);
  out.with08 = draw(0.8);
  out.with1 = draw(1);
  out.programs = renderer.info.programs?.length;
} catch (e) { (out.errors as string[]).push(String((e as Error).stack ?? e)); }
(window as unknown as { RESULT: unknown }).RESULT = out;
