// The frame interface (kit/05-ARCHITECTURE.md, The frame interface; Modes): one object on window,
// `window.showcase`. Every helper command and the final render draw through it, in `capture`.
//
// What stands behind it today is the engine base of Phase 0. The world, the walker, the performer and
// the film are not built: every call that needs one of them says so in what it returns (`placeholder`,
// `standIn`, `notBuilt`), and returns no number, camera, shot or event that was not computed.
import { FixedClock } from '../core/clock.ts';
import { finalSize, type PageConfig, type PageData } from '../core/page-config.ts';
import { FrameRenderer, type DrawableScene } from '../core/renderer.ts';
import { isTierName, samplesOf, shutterSeconds, type TierName } from '../core/sampler.ts';
import { nearest, presetList, type Preset } from './presets.ts';
import { afterRest, followDisplay, stopwatch } from './realtime.ts';
import { shownFrameText, shownFrameTimer } from './frame-times.ts';
import { hostLines, readHost } from './host.ts';
import { fittedSize, windowBuffer } from './window.ts';

/** How long a window's size must rest before the buffers are made anew at it, in milliseconds. */
const RESIZE_REST_MS = 150;

export type Mode = 'live' | 'autopilot' | 'capture' | 'probe';
export const MODES: readonly Mode[] = ['live', 'autopilot', 'capture', 'probe'];

/** The diagnostic views. The names are fixed by the architecture. */
export const DIAGNOSTICS = ['standins', 'ids', 'albedo', 'normals', 'depth', 'texels', 'light', 'fires', 'water', 'colliders', 'path', 'messages'] as const;

/** A scene that stands in for the world until the world is built. */
export interface StandInScene extends DrawableScene {
  readonly seed: number;
  describe(): Record<string, unknown>;
  piecesDocument(): Record<string, unknown>;
}

export interface BuildFacts {
  commit: string | null;
  dirty: boolean | null;
  configSha256?: string;
  versions: Record<string, string>;
}

export interface StartOptions {
  /** The page's cut of the config, read strictly (src/core/page-config.ts). */
  config: PageConfig;
  /** What the whole config's check found at build time. */
  page: PageData;
  build: BuildFacts;
  fail(text: string): never;
  /** The stand-in scene and the diagnostic views it can draw. The interface never imports it itself. */
  loadStandIn(seed: number): Promise<{ scene: StandInScene; diagnostics: readonly string[] }>;
}

export interface Take {
  preset?: string;
  seed?: number;
  /** The inputs, each at its tick number. */
  inputs?: { tick: number; [k: string]: unknown }[];
  /** How many frames the take holds, when its maker knows. */
  frames?: number;
}

const NOT_BUILT: Record<string, string> = {
  world: 'The world (src/world/, src/scenes/) is not built: Phase 0 builds the engine base only. The heavy test scene stands in for it, flagged.',
  walker: 'The walker and the state of the walk (src/walk/) are not built: state() holds the clock, the seed and the preset only.',
  performer: 'The performer (src/perform/) is not built: autopilot plays the stand-in scene\'s own move, and inputs() steps the clock and handles no input.',
  film: 'The film (src/film/) is not built: film() and filmState() are placeholders with no frame count, shot or camera.',
  sound: 'No sound event exists: events() is empty and says so.',
  headset: 'The headset session through @iwsdk/core is not wired: live mode draws to the page only.',
  controls: 'Mouse and keys do not move a walker yet: there is none.',
};

function toBase64(bytes: Uint8Array): string {
  let out = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) out += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk) as unknown as number[]);
  return btoa(out);
}

async function sha256Hex(text: string): Promise<string | null> {
  if (!globalThis.crypto?.subtle) return null;
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function startShowcase(o: StartOptions): Promise<void> {
  const config = o.config;
  const params = new URLSearchParams(location.search);
  const note = (text: string) => console.warn(`showcase: ${text}`);

  // The address: mode, and the review menu (tier, seed, preset, view, stats). A bad value is repaired, with a note.
  const modeAsked = nearest(params.get('mode'), MODES, 'live');
  if (modeAsked.repaired) note(`mode "${params.get('mode')}" is not a mode; using "${modeAsked.value}".`);
  const mode = modeAsked.value as Mode;
  const tierAsked = nearest(params.get('tier'), ['rough', 'preview', 'film'], 'rough');
  if (tierAsked.repaired) note(`tier "${params.get('tier')}" is not a tier; using "${tierAsked.value}".`);
  let tier = tierAsked.value as TierName;
  let seed = config.seed;
  if (params.has('seed')) {
    const n = Number(params.get('seed'));
    if (Number.isInteger(n) && n >= 0 && n <= 0xffffffff) seed = n;
    else note(`seed "${params.get('seed')}" is not a whole number from 0 to 4294967295; using the config's seed ${config.seed}.`);
  }
  const lookSample = Object.entries(config.units).find(([, u]) => u.lookSample)?.[0] ?? null;
  const presets: Preset[] = presetList(Object.keys(config.units), lookSample);
  const presetAsked = nearest(params.get('preset'), presets.map((p) => p.name), 'start');
  if (presetAsked.repaired) note(`preset "${params.get('preset')}" is not a preset; using "${presetAsked.value}".`);
  let preset = presetAsked.value;
  const stats = mode !== 'capture' && params.has('stats') && params.get('stats') !== '0';

  const canvas = document.getElementById('view') as HTMLCanvasElement | null;
  if (!canvas) o.fail('The page has no canvas with the id "view".');
  let renderer: FrameRenderer;
  try {
    renderer = new FrameRenderer(canvas!);
  } catch (e) {
    o.fail(`Swamp Temple Expedition cannot be drawn here. ${(e as Error).message}`);
  }

  let standIn = await o.loadStandIn(seed);
  let scene: StandInScene = standIn.scene;
  const clock = new FixedClock({ tickHz: config.clock.tickHz, physicsSubsteps: config.clock.physicsSubsteps, captureFps: config.clock.captureFps, maxCatchUpTicks: config.clock.maxCatchUpTicks });
  let format = { name: 'preview', width: config.formats.preview.width, height: config.formats.preview.height };
  renderer!.setSize(format.width, format.height);

  // How the canvas is shown. In the modes a visitor sees (live, autopilot) the drawing fills the window and
  // is drawn at the size it is shown. In capture and probe the picture keeps its fixed size and is fitted.
  const fillsWindow = mode === 'live' || mode === 'autopilot';
  // The two caps of the buffer in a window, from the config (formats.window).
  const windowCaps = { maxPixelRatio: config.formats.window.maxPixelRatio, maxPixels: config.formats.window.maxPixels };
  const stage = canvas!.parentElement ?? document.body;
  let buffersNew = true;
  /** capture and probe: centred by the page's style, fitted inside the window, never larger than its own pixels. */
  const fitToWindow = (): void => {
    const shown = fittedSize(renderer!.width, renderer!.height, stage.clientWidth, stage.clientHeight, window.devicePixelRatio);
    canvas!.style.width = `${shown.width}px`;
    canvas!.style.height = `${shown.height}px`;
  };
  /** live and autopilot: the buffer follows the window. True where the buffers were made anew. */
  const fillWindow = (): boolean => {
    const cssWidth = stage.clientWidth;
    const cssHeight = stage.clientHeight;
    canvas!.style.width = '100%';
    canvas!.style.height = '100%';
    // A window of no size (a hidden tab on some machines): the buffers stay as they are until it has one.
    if (!(cssWidth > 0) || !(cssHeight > 0)) return false;
    const buffer = windowBuffer(cssWidth, cssHeight, window.devicePixelRatio, { ...windowCaps, maxSide: renderer!.maxSide });
    if (buffer.width === renderer!.width && buffer.height === renderer!.height && format.name === 'window') return false;
    // setSize disposes the old targets before it makes the new ones; the scene's own follow at its next draw.
    renderer!.setSize(buffer.width, buffer.height);
    format = { name: 'window', width: buffer.width, height: buffer.height };
    buffersNew = true;
    return true;
  };
  if (fillsWindow) fillWindow();
  else fitToWindow();
  let diagnostic: string | null = null;
  let take: (Take & { id: string | null }) | null = null;
  let lastRgb: Uint8Array | null = null;
  let lastRecord: Record<string, unknown> | null = null;
  let inputsRun = 0;

  const builtDiagnostics = () => DIAGNOSTICS.filter((d) => standIn.diagnostics.includes(d));
  const setDiagnostic = (name: string | null): { diagnostic: string | null; standIn: boolean } => {
    if (name === null || name === '' || name === 'none') {
      diagnostic = null;
      return { diagnostic, standIn: false };
    }
    if (!(DIAGNOSTICS as readonly string[]).includes(name)) throw new Error(`"${name}" is not a diagnostic view. The views are: ${DIAGNOSTICS.join(', ')}.`);
    if (!standIn.diagnostics.includes(name)) {
      throw new Error(`The diagnostic view "${name}" is not built yet: it shows a thing of the world (kit/04-LOOK.md, 9), and the world is not built. Built on the stand-in scene: ${builtDiagnostics().join(', ')}.`);
    }
    diagnostic = name;
    return { diagnostic, standIn: true };
  };
  if (params.has('view')) {
    try {
      setDiagnostic(params.get('view'));
    } catch (e) {
      note(`${(e as Error).message} Showing the clean picture.`);
    }
  }

  const tierSamples = () => config.tiers[tier].samples;
  const shutter = () => shutterSeconds(config.film.fps, config.film.shutterDegrees);

  /** Draws the scene at a time and keeps the pixels. The one way a picture is made, in every mode. */
  const drawAt = (seconds: number, what: Record<string, unknown>): Record<string, unknown> => {
    renderer!.draw(scene, { time: seconds, samples: samplesOf(tierSamples()), shutter: shutter(), diagnostic });
    lastRgb = mode === 'capture' ? renderer!.readRgb() : null;
    // Where no pixels are read back, the first frame in new buffers is checked all the same: a refused call is loud.
    if (mode !== 'capture' && buffersNew) renderer!.checkGraphics();
    buffersNew = false;
    lastRecord = {
      ...what,
      seconds,
      width: renderer!.width,
      height: renderer!.height,
      format: format.name,
      tier,
      samples: diagnostic ? 1 : tierSamples(),
      diagnostic,
      seed: scene.seed,
      preset,
      scene: scene.name,
      standIn: scene.standIn,
      drawCalls: renderer!.lastFrame.calls,
      triangles: renderer!.lastFrame.triangles,
    };
    return lastRecord;
  };

  const viewNames = () => [...config.views, 'testscene'];

  // Where the page stands: read from the browser each time it is asked, never kept and never guessed.
  // It asks a policy object only: no headset session is started or asked for.
  const host = () => readHost({ self: window.self, top: window.top, document: document as unknown as Parameters<typeof readHost>[0]['document'] }, config.host.xrCheck);

  /** The frames the display loop of live and autopilot has drawn and handed to the display, and the size of the last one. */
  const shown = { frames: 0, width: 0, height: 0 };
  const countShown = (): void => {
    shown.frames += 1;
    shown.width = renderer!.width;
    shown.height = renderer!.height;
  };

  const showcase = {
    /** Resolves to info() when everything a frame needs is loaded. Set below. */
    ready: null as unknown as Promise<Record<string, unknown>>,

    info(): Record<string, unknown> {
      const final = finalSize(config);
      return {
        name: config.name,
        mode,
        frameRate: { film: config.film.fps, preview: config.formats.preview.fps, capture: config.clock.captureFps },
        tickHz: config.clock.tickHz,
        physicsSubsteps: config.clock.physicsSubsteps,
        format: { ...format },
        host: host(),
        // What the display loop has shown: how many frames, and the size of the last. A helper that waits for a
        // frame waits on this count, never on wall time. In capture and probe the loop does not run: zero.
        shown: { ...shown },
        window: fillsWindow ? { fills: true, cssWidth: stage.clientWidth, cssHeight: stage.clientHeight, devicePixelRatio: window.devicePixelRatio, caps: { ...windowCaps } } : { fills: false },
        formats: { preview: { ...config.formats.preview }, sceneStill: { ...config.formats.sceneStill }, final },
        tier: { name: tier, samples: tierSamples() },
        tiers: { rough: config.tiers.rough.samples, preview: config.tiers.preview.samples, film: config.tiers.film.samples },
        shutterSeconds: shutter(),
        diagnostic,
        diagnostics: { names: [...DIAGNOSTICS], built: builtDiagnostics(), notBuilt: DIAGNOSTICS.filter((d) => !standIn.diagnostics.includes(d)) },
        preset,
        presets: presets.map((p) => ({ ...p })),
        seed: scene.seed,
        hashes: {
          commit: o.build.commit,
          commitDirty: o.build.dirty,
          config: o.build.configSha256 ?? null,
          layout: o.page.hashes.layout,
          inventory: o.page.hashes.inventory,
        },
        versions: { ...o.build.versions },
        standIns: [{ part: scene.name, standsInFor: 'the whole world', flaggedIn: 'the standins view and every record of a drawn frame (standIn: true)' }],
        scene: scene.describe(),
        graphics: renderer!.describe(),
        take: take ? { id: take.id, preset: take.preset ?? preset, seed: take.seed ?? scene.seed, inputs: take.inputs?.length ?? 0, frames: take.frames ?? null } : null,
        silentWorld: o.page.silentWorld,
        warnings: o.page.warnings.map((w) => ({ ...w })),
        notBuilt: { ...NOT_BUILT },
      };
    },

    /** A format by its name in the config (preview, sceneStill, final) or a size in real pixels. */
    setFormat(f: string | { width: number; height: number; name?: string }): Record<string, unknown> {
      if (fillsWindow) throw new Error(`In ${mode} the drawing follows the window, so it takes no format. setFormat answers in capture and probe.`);
      let next: { name: string; width: number; height: number };
      if (typeof f === 'string') {
        if (f === 'preview') next = { name: f, width: config.formats.preview.width, height: config.formats.preview.height };
        else if (f === 'sceneStill') next = { name: f, width: config.formats.sceneStill.width, height: config.formats.sceneStill.height };
        else if (f === 'final') {
          const size = finalSize(config);
          if (!size) throw new Error(`film.finalResolution ("${config.film.finalResolution}") gives no size.`);
          next = { name: f, ...size };
        } else throw new Error(`"${f}" is not a format. The formats are: preview, sceneStill, final, or a size { width, height }.`);
      } else if (f && Number.isInteger(f.width) && Number.isInteger(f.height)) {
        next = { name: f.name ?? `${f.width}x${f.height}`, width: f.width, height: f.height };
      } else throw new Error('setFormat takes a format\'s name or a size { width, height } in whole pixels.');
      renderer!.setSize(next.width, next.height);
      format = next;
      buffersNew = true;
      fitToWindow();
      return { ...format };
    },

    setTier(name: string): Record<string, unknown> {
      if (!isTierName(name)) throw new Error(`"${String(name)}" is not a tier. The tiers are: rough, preview, film.`);
      tier = name;
      return { name: tier, samples: tierSamples() };
    },

    setDiagnostic,

    /** A take is a preset, a seed and a list of inputs. Loads everything its frames need before one is drawn. */
    async loadTake(t: Take): Promise<Record<string, unknown>> {
      if (!t || typeof t !== 'object') throw new Error('loadTake takes a take: { preset, seed, inputs }.');
      const wantSeed = t.seed ?? config.seed;
      if (!Number.isInteger(wantSeed) || wantSeed < 0 || wantSeed > 0xffffffff) throw new Error(`A take's seed is a whole number from 0 to 4294967295; got ${String(t.seed)}.`);
      const wantPreset = t.preset ?? 'start';
      if (!presets.some((p) => p.name === wantPreset)) throw new Error(`The take names the preset "${wantPreset}", which is not a preset. The presets are: ${presets.map((p) => p.name).join(', ')}.`);
      const inputs = t.inputs ?? [];
      if (!Array.isArray(inputs)) throw new Error('A take\'s inputs are a list.');
      let lastTick = -1;
      inputs.forEach((input, i) => {
        if (!input || !Number.isInteger(input.tick) || input.tick < 0) throw new Error(`Input ${i} of the take has no tick number (a whole number, 0 or more).`);
        if (input.tick < lastTick) throw new Error(`Input ${i} of the take is at tick ${input.tick}, before the input ahead of it (${lastTick}): the list is in tick order.`);
        lastTick = input.tick;
      });
      if (t.frames !== undefined && (!Number.isInteger(t.frames) || t.frames < 1)) throw new Error(`A take's frame count is a whole number, 1 or more; got ${String(t.frames)}.`);
      if (wantSeed !== scene.seed) {
        standIn = await o.loadStandIn(wantSeed);
        scene = standIn.scene;
      }
      preset = wantPreset;
      clock.reset();
      clock.step(0);
      inputsRun = 0;
      const id = await sha256Hex(JSON.stringify({ preset: wantPreset, seed: wantSeed, inputs, frames: t.frames ?? null }));
      take = { preset: wantPreset, seed: wantSeed, inputs, frames: t.frames, id };
      return {
        id,
        preset: wantPreset,
        presetBuilt: false,
        seed: wantSeed,
        inputs: inputs.length,
        inputsHandled: 0,
        frames: t.frames ?? null,
        standIn: true,
        scene: scene.name,
        note: `${NOT_BUILT.walker} ${NOT_BUILT.performer}`,
      };
    },

    /** Draws one clean frame of the take and resolves when it is drawn. Time is the frame index over clock.captureFps. */
    async frame(index: number): Promise<Record<string, unknown>> {
      if (!take) throw new Error('No take is loaded: call loadTake(take) before frame(index).');
      const tick = clock.tickOfFrame(index);
      if (take.frames !== undefined && index >= take.frames) throw new Error(`The take holds ${take.frames} frames; frame ${index} is past its end.`);
      return drawAt(index / config.clock.captureFps, { kind: 'frame', index, tick, take: take.id });
    },

    /** Draws the still of a view of `views`. Until the world stands, every view is the stand-in scene, flagged. */
    async still(view: string): Promise<Record<string, unknown>> {
      if (!viewNames().includes(view)) throw new Error(`"${String(view)}" is not a view. The views are: ${viewNames().join(', ')}.`);
      const own = view === 'testscene';
      return drawAt(clock.seconds, {
        kind: 'still',
        view,
        tick: clock.tick,
        standIn: true,
        standsInFor: own ? null : view,
        note: own ? 'The heavy test scene of Phase 0.' : `The view "${view}" is not built: its camera, state and tick are the world's. This is the heavy test scene standing in, at its own camera.`,
      });
    },

    /** For tests: the clock stops following real time and is stepped that many ticks. */
    step(ticks: number): Record<string, unknown> {
      const tick = clock.step(ticks);
      return { tick, seconds: clock.seconds };
    },

    /** The state as plain data at the current tick. */
    state(): Record<string, unknown> {
      return {
        tick: clock.tick,
        seconds: clock.seconds,
        followsRealTime: clock.followsRealTime,
        seed: scene.seed,
        preset,
        scene: scene.name,
        standIn: true,
        walker: null,
        hands: null,
        mechanisms: null,
        creatures: null,
        messages: null,
        escape: null,
        inputsRun,
        notBuilt: [NOT_BUILT.walker],
      };
    },

    /** Runs a list of inputs, each at its tick number. With no walker yet, the clock is stepped to each tick and no input is handled. */
    inputs(list: { tick: number; [k: string]: unknown }[]): Record<string, unknown> {
      if (!Array.isArray(list)) throw new Error('inputs takes a list of inputs, each with its tick number.');
      let lastTick = clock.tick;
      list.forEach((input, i) => {
        if (!input || !Number.isInteger(input.tick) || input.tick < 0) throw new Error(`Input ${i} has no tick number (a whole number, 0 or more).`);
        if (input.tick < lastTick) throw new Error(`Input ${i} is at tick ${input.tick}, and the clock is already at tick ${lastTick}: an input cannot run in the past.`);
        lastTick = input.tick;
      });
      for (const input of list) {
        clock.step(input.tick - clock.tick);
        inputsRun += 1;
      }
      return { ran: list.length, handled: 0, unhandled: list.length, tick: clock.tick, seconds: clock.seconds, placeholder: true, reason: NOT_BUILT.performer };
    },

    /** The take's sound events, for `npm run mix`. None exists yet. */
    events(): Record<string, unknown> {
      return { placeholder: true, take: take?.id ?? null, events: [], reason: NOT_BUILT.sound };
    },

    /** The film: frame count, shots, key frames. Not built: no number is given. */
    film(): Record<string, unknown> {
      return { placeholder: true, frameCount: null, fps: config.film.fps, shots: [], keyFrames: [], reason: NOT_BUILT.film };
    },

    /** The camera and shot of a frame of the film, without drawing. Not built. */
    filmState(frame: number): Record<string, unknown> {
      if (!Number.isInteger(frame) || frame < 0) throw new Error(`A frame index is a whole number, 0 or more; got ${String(frame)}.`);
      return { placeholder: true, frame, camera: null, shot: null, reason: NOT_BUILT.film };
    },

    // Beside the architecture's members, for the helper commands in tools/lib/capture.mjs:

    /** The last drawn frame as 8-bit RGB, rows from the top, in base64, with its record. Capture mode only. */
    pixels(): { base64: string; width: number; height: number; record: Record<string, unknown> | null } {
      if (!lastRgb) throw new Error(mode === 'capture' ? 'Nothing is drawn yet: call frame(index) or still(view) first.' : 'pixels() answers in capture mode only.');
      return { base64: toBase64(lastRgb), width: renderer!.width, height: renderer!.height, record: lastRecord };
    },

    /** The stand-in scene's own calls. They go when the world stands. */
    testscene: {
      pieces: () => scene.piecesDocument(),
      describe: () => scene.describe(),
    },
  };

  (window as unknown as { showcase: typeof showcase }).showcase = showcase;

  const statsEl = document.getElementById('stats');
  const say = (text: string) => {
    if (stats && statsEl) {
      statsEl.hidden = false;
      statsEl.textContent = text;
    }
  };

  if (!fillsWindow) window.addEventListener('resize', fitToWindow);

  if (mode === 'capture') {
    clock.step(0);
    // Everything a frame needs is loaded before one is drawn: the first draw compiles every program.
    showcase.ready = Promise.resolve().then(() => showcase.info());
    return;
  }

  if (mode === 'probe') {
    const el = document.getElementById('probe');
    const run = async () => {
      clock.step(0);
      const times: number[] = [];
      const frames = 12;
      for (let i = 0; i < frames + 2; i += 1) {
        const watch = stopwatch();
        drawAt(i / config.clock.captureFps, { kind: 'probe', index: i });
        // Reading one pixel back makes the graphics side finish the frame before the watch is read.
        const gl = renderer!.renderer.getContext();
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        if (i >= 2) times.push(watch());
        await new Promise((r) => requestAnimationFrame(() => r(null)));
      }
      times.sort((a, b) => a - b);
      const g = renderer!.describe();
      const software = /swiftshader|llvmpipe|software/i.test(g.renderer);
      const lines = [
        'Swamp Temple Expedition: probe',
        `drawn by: ${g.renderer}${software ? ' (software: not a graphics card)' : ''}`,
        `scene: ${scene.name} (stand-in), ${renderer!.width}x${renderer!.height}, tier ${tier} (${tierSamples()} sample${tierSamples() === 1 ? '' : 's'})`,
        `frames measured: ${times.length}`,
        `seconds a frame: median ${times[Math.floor(times.length / 2)].toFixed(4)}, best ${times[0].toFixed(4)}, worst ${times[times.length - 1].toFixed(4)}`,
        `frames a second (median): ${(1 / times[Math.floor(times.length / 2)]).toFixed(1)}`,
        ...hostLines(host()),
        `commit: ${o.build.commit ?? 'unknown'}`,
      ];
      if (el) {
        el.hidden = false;
        el.textContent = lines.join('\n');
      }
      return showcase.info();
    };
    showcase.ready = run();
    return;
  }

  // live and autopilot: the ticks follow real time in whole ticks; a slow machine runs slow and never skips.
  // The drawing fills the window. When the window's size has rested, the buffers are made anew at that size.
  clock.resume();
  if (mode === 'autopilot') note(NOT_BUILT.performer);
  drawAt(0, { kind: 'live' });
  countShown();
  window.addEventListener('resize', afterRest(() => void fillWindow(), RESIZE_REST_MS));
  // The real time from one shown frame to the next, for the stats line only: it never reaches the state or a pixel.
  const shownTimer = shownFrameTimer();
  const stop = followDisplay((elapsed) => {
    shownTimer.passed(elapsed);
    const ran = clock.follow(elapsed);
    if (ran > 0 || clock.followsRealTime) {
      try {
        drawAt(clock.seconds, { kind: mode });
      } catch (e) {
        // A frame the graphics side refused is never shown as if it were whole: the drawing stops and says why.
        stop();
        o.fail(`Swamp Temple Expedition stopped drawing. ${(e as Error).message}`);
      }
      countShown();
      const sinceShown = shownTimer.shown();
      // The time given is the display's own: from the frame shown before this one to this one. Timing the
      // call that hands a frame over would read a few milliseconds also where the drawing takes seconds.
      if (stats) say(`${mode} · tick ${clock.tick} · ${tier} · ${renderer!.width}x${renderer!.height} · ${renderer!.lastFrame.calls} draws · ${renderer!.lastFrame.triangles} triangles · ${shownFrameText(sinceShown)} · stand-in scene`);
    }
  });
  showcase.ready = Promise.resolve(showcase.info());
}
