// The config loader (kit/05-ARCHITECTURE.md, The config). config/showcase.json holds every number,
// id, name and path; it is validated at startup and startup fails loudly on each fault the
// architecture lists. Four cases must not fail, and come back as warnings instead.
//
// The loader is pure: it is handed the parsed config and the facts of the files beside it
// (sha256 of each picture and world file, the sound ids, whether sound packs stand), and reads
// nothing itself. On the page the facts are made at build time (vite.config.ts); in a test and in
// a tool they are read from disk (src/core/config-facts.ts).

export interface ConfigFacts {
  /** The sha256 of each file by its repo path; null where the file is missing. */
  files: Record<string, string | null>;
  /** The ids of sound/cues.json; null where that file could not be read. */
  soundIds: string[] | null;
  /** True where sound packs stand to be copied into the build. */
  soundPacks: boolean;
}

export interface ConfigFailure {
  /** A short fixed name of the fault, for tests and logs. */
  code: string;
  message: string;
}

export class ConfigError extends Error {
  readonly failures: ConfigFailure[];
  constructor(failures: ConfigFailure[]) {
    super(`config/showcase.json failed its startup check (${failures.length}):\n${failures.map((f) => `- [${f.code}] ${f.message}`).join('\n')}`);
    this.name = 'ConfigError';
    this.failures = failures;
  }
}

export interface TierConfig { samples: number; what?: string }
export interface FormatConfig { width: number; height: number; fps?: number }

/** The parts of the config the engine reads by name. Everything else stays reachable as plain data. */
export interface ShowcaseConfig {
  version: number;
  name: string;
  slug: string;
  seed: number;
  clock: { tickHz: number; physicsSubsteps: number; captureFps: number; maxCatchUpTicks: number };
  formats: { preview: Required<FormatConfig>; sceneStill: FormatConfig; window: { maxPixelRatio: number; maxPixels: number }; captureFovDegrees: number };
  tiers: { rough: TierConfig; preview: TierConfig; film: TierConfig };
  film: { fps: number; maxSeconds: number; bodySeconds: number; moments: unknown[]; finalResolution: string; shutterDegrees: number };
  work: { freeDiskGb: number; sharePsnrDb: number; renderProcessesPerMachine: number; [k: string]: unknown };
  walk: { eyeHeightM: number; [k: string]: unknown };
  units: Record<string, { name: string; area: string; lookSample: boolean; keys: string[]; pending: string[] }>;
  views: Record<string, { unit: string; beside?: string; lookTargets?: string[]; tier?: string; format?: string; [k: string]: unknown }>;
  keys: Record<string, { file: string; sha256: string; [k: string]: unknown }>;
  keysPending: Record<string, { file: string; sha256: string; [k: string]: unknown }>;
  world: { inventory: { path: string; sha256: string }; layout: { path: string; sha256: string } };
  [key: string]: unknown;
}

export interface LoadedConfig {
  config: ShowcaseConfig;
  /** What is not a startup failure but must be said. */
  warnings: ConfigFailure[];
  /** False while elevenlabs.cap or elevenlabs.heldForNotes is not a number: then no call to ElevenLabs of any kind is made. */
  soundCallsAllowed: boolean;
  /** True where the build has no sound packs: the world is silent, and that is not a failure. */
  silentWorld: boolean;
}

/** Every top-level key of the config, in the file's order (kit/05-ARCHITECTURE.md, the table of keys). */
export const TOP_LEVEL_KEYS = [
  'version', 'name', 'slug', 'kind', 'plan', 'hold', 'seed', 'seedNote', 'repo', 'host', 'quality', 'review', 'manager', 'work',
  'units', 'views', 'keys', 'keysPending', 'keysPendingWords', 'settled', 'world', 'walk', 'danger', 'hands', 'messages',
  'creatures', 'performer', 'method', 'look', 'clock', 'formats', 'tiers', 'film', 'export', 'elevenlabs', 'music', 'mix', 'budgets',
] as const;

/** The nested keys the startup checks and the engine read. A missing one is a startup failure. */
export const REQUIRED_PATHS = [
  'hold.liftedWords', 'host.xrCheck', 'repo.maxFileMb', 'repo.hostedFileMaxMb', 'quality.aim', 'quality.minimum', 'quality.hours', 'quality.pickedOn',
  'review.stops', 'work.freeDiskGb', 'work.sharePsnrDb', 'work.renderProcessesPerMachine',
  'world.inventory.path', 'world.inventory.sha256', 'world.layout.path', 'world.layout.sha256',
  'walk.eyeHeightM', 'walk.bodyWidthM', 'walk.walkSpeedMps', 'walk.wadeSpeedMps',
  'danger.healthBar', 'danger.gameOver', 'danger.flashSeconds', 'danger.causes', 'danger.returnCue',
  'hands.items', 'messages.items', 'messages.neededLater', 'creatures.spider', 'creatures.alligator',
  'look.file', 'look.target', 'look.lightGroups',
  'clock.tickHz', 'clock.physicsSubsteps', 'clock.captureFps', 'clock.maxCatchUpTicks',
  'formats.preview.width', 'formats.preview.height', 'formats.preview.fps', 'formats.sceneStill.width', 'formats.sceneStill.height',
  'formats.window.maxPixelRatio', 'formats.window.maxPixels', 'formats.captureFovDegrees', 'tiers.rough.samples', 'tiers.preview.samples', 'tiers.film.samples',
  'film.maxSeconds', 'film.bodySeconds', 'film.fps', 'film.finalResolution', 'film.moments', 'film.shutterDegrees',
  'elevenlabs.soundTest.cues', 'budgets.site.largestFileMb',
] as const;

/** The low views: a test view whose camera stands more than 1 m below the walker's eye. Its unit needs a walker's still. */
export const LOW_VIEWS = ['roots.test', 'spider.test', 'escape.test'] as const;

/** The one view that belongs to no unit. */
export const WHOLE_FILM_VIEW = 'whole.film';

function at(root: unknown, path: string): unknown {
  let v: unknown = root;
  for (const part of path.split('.')) {
    if (v === null || typeof v !== 'object' || !(part in (v as Record<string, unknown>))) return undefined;
    v = (v as Record<string, unknown>)[part];
  }
  return v;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

/** True where a slot holds Brandon's own words with their date, such as: Brandon, Dec 2, 2026, 10:50 AM MT: "…". */
export function holdsBrandonsWords(v: unknown): boolean {
  if (typeof v !== 'string') return false;
  const text = v.trim();
  if (/^not\b/i.test(text)) return false;
  return /^Brandon, [A-Z][a-z]{2,8} \d{1,2}, \d{4}[^"“]*["“][^"”]+["”]/.test(text);
}

function list(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

/**
 * Checks the config against the architecture's startup rules.
 * Throws ConfigError with every failure it found; returns the config and the warnings otherwise.
 */
export function loadConfig(raw: unknown, facts: ConfigFacts): LoadedConfig {
  const failures: ConfigFailure[] = [];
  const warnings: ConfigFailure[] = [];
  const fail = (code: string, message: string) => failures.push({ code, message });
  const warn = (code: string, message: string) => warnings.push({ code, message });

  if (!isRecord(raw)) throw new ConfigError([{ code: 'missing-key', message: 'The config is not an object.' }]);

  // 1. A missing key.
  for (const key of TOP_LEVEL_KEYS) if (!(key in raw)) fail('missing-key', `The key \`${key}\` is missing.`);
  for (const path of REQUIRED_PATHS) {
    const top = path.split('.')[0];
    if (top in raw && at(raw, path) === undefined) fail('missing-key', `The key \`${path}\` is missing.`);
  }

  const units = isRecord(raw.units) ? raw.units : {};
  const views = isRecord(raw.views) ? raw.views : {};
  const keys = isRecord(raw.keys) ? raw.keys : {};
  const keysPending = isRecord(raw.keysPending) ? raw.keysPending : {};
  const handsItems = isRecord(at(raw, 'hands.items')) ? (at(raw, 'hands.items') as Record<string, unknown>) : {};
  const creatures = isRecord(raw.creatures) ? raw.creatures : {};
  const isPicture = (id: unknown) => typeof id === 'string' && (id in keys || id in keysPending);
  const isUnit = (id: unknown) => typeof id === 'string' && id in units;

  // 2. A reference to a unit, view, key, creature, tool or sound id that does not exist.
  for (const [id, u] of Object.entries(units)) {
    if (!isRecord(u)) { fail('missing-key', `The unit \`${id}\` is not an object.`); continue; }
    for (const k of list(u.keys)) if (!(typeof k === 'string' && k in keys)) fail('bad-reference', `The unit \`${id}\` names the key \`${String(k)}\`, which is not in \`keys\`.`);
    for (const k of list(u.pending)) if (!(typeof k === 'string' && k in keysPending)) fail('bad-reference', `The unit \`${id}\` names the pending picture \`${String(k)}\`, which is not in \`keysPending\`.`);
  }
  for (const [id, v] of Object.entries(views)) {
    if (!isRecord(v)) { fail('missing-key', `The view \`${id}\` is not an object.`); continue; }
    if (id !== WHOLE_FILM_VIEW && !isUnit(v.unit)) fail('bad-reference', `The view \`${id}\` names the unit \`${String(v.unit)}\`, which is not in \`units\`.`);
    if (id !== WHOLE_FILM_VIEW && v.beside === undefined) fail('missing-key', `The view \`${id}\` has no \`beside\`.`);
    if (typeof v.beside === 'string' && v.beside !== 'none' && !isPicture(v.beside)) fail('bad-reference', `The view \`${id}\` sits beside \`${v.beside}\`, which is not in \`keys\` or \`keysPending\`.`);
    if (typeof v.tier === 'string' && !isRecord(at(raw, `tiers.${v.tier}`))) fail('bad-reference', `The view \`${id}\` names the tier \`${v.tier}\`, which is not in \`tiers\`.`);
    // 5. A view that stands at no picture's camera needs its look targets.
    if (v.beside === 'none') {
      const targets = v.lookTargets;
      if (!Array.isArray(targets) || targets.length === 0) fail('look-targets', `The view \`${id}\` has \`beside\` "none" and its \`lookTargets\` list is missing or empty.`);
      else for (const t of targets) if (!isPicture(t)) fail('look-targets', `The view \`${id}\` names the look target \`${String(t)}\`, which is not in \`keys\` or \`keysPending\`.`);
    }
  }
  for (const [id, k] of Object.entries({ ...keys, ...keysPending })) {
    if (!isRecord(k)) continue;
    for (const u of list(k.units)) if (!isUnit(u)) fail('bad-reference', `The picture \`${id}\` names the unit \`${String(u)}\`, which is not in \`units\`.`);
  }
  for (const id of ['spider', 'alligator']) {
    const c = creatures[id];
    if (!isRecord(c)) continue;
    if (!isUnit(c.unit)) fail('bad-reference', `The creature \`${id}\` names the unit \`${String(c.unit)}\`, which is not in \`units\`.`);
    for (const p of list(c.pictures)) if (!isPicture(p)) fail('bad-reference', `The creature \`${id}\` names the picture \`${String(p)}\`, which is not in \`keys\` or \`keysPending\`.`);
  }
  for (const [id, item] of Object.entries(handsItems)) {
    if (isRecord(item) && item.picture !== undefined && !isPicture(item.picture)) fail('bad-reference', `The tool \`${id}\` names the picture \`${String(item.picture)}\`, which is not in \`keys\` or \`keysPending\`.`);
  }
  const lookTarget = at(raw, 'look.target');
  if (lookTarget !== undefined && !isPicture(lookTarget)) fail('bad-reference', `\`look.target\` names \`${String(lookTarget)}\`, which is not in \`keys\`.`);
  const causes = list(at(raw, 'danger.causes'));
  for (const c of causes) {
    if (isRecord(c) && !isUnit(c.unit)) fail('bad-reference', `A cause of \`danger.causes\` names the unit \`${String(c.unit)}\`, which is not in \`units\`.`);
  }
  if (facts.soundIds === null) {
    fail('bad-reference', 'sound/cues.json could not be read, so no sound id can be checked.');
  } else {
    const sounds = new Set(facts.soundIds);
    for (const c of causes) if (isRecord(c) && !sounds.has(String(c.cue))) fail('bad-reference', `A cause of \`danger.causes\` names the sound \`${String(c.cue)}\`, which is not in sound/cues.json.`);
    const ret = at(raw, 'danger.returnCue');
    if (ret !== undefined && !sounds.has(String(ret))) fail('bad-reference', `\`danger.returnCue\` names the sound \`${String(ret)}\`, which is not in sound/cues.json.`);
    for (const c of list(at(raw, 'elevenlabs.soundTest.cues'))) if (!sounds.has(String(c))) fail('bad-reference', `\`elevenlabs.soundTest.cues\` names the sound \`${String(c)}\`, which is not in sound/cues.json.`);
    for (const s of list(at(raw, 'elevenlabs.modelTest.sounds'))) if (isRecord(s) && !sounds.has(String(s.cue))) fail('bad-reference', `\`elevenlabs.modelTest.sounds\` names the sound \`${String(s.cue)}\`, which is not in sound/cues.json.`);
    const price = at(raw, 'elevenlabs.priceTest.sound');
    if (price !== undefined && !sounds.has(String(price))) fail('bad-reference', `\`elevenlabs.priceTest.sound\` names the sound \`${String(price)}\`, which is not in sound/cues.json.`);
  }

  // 3. A unit with no test view; a look-sample unit with no look view.
  for (const [id, u] of Object.entries(units)) {
    if (!(`${id}.test` in views)) fail('unit-test-view', `The unit \`${id}\` has no view \`${id}.test\`.`);
    if (isRecord(u) && u.lookSample === true && !(`${id}.look` in views)) fail('unit-look-view', `The look-sample unit \`${id}\` has no view \`${id}.look\`.`);
  }

  // 4. A low view whose unit has no walker's still.
  for (const low of LOW_VIEWS) {
    const unit = low.split('.')[0];
    if (low in views && !(`${unit}.walker` in views)) fail('low-view-walker', `The low view \`${low}\` stands, and its unit has no walker's still \`${unit}.walker\`.`);
  }

  // 6. A picture of keys that is missing or changed. A picture of keysPending is a warning only.
  const checkPicture = (id: string, k: unknown, pending: boolean) => {
    if (!isRecord(k) || typeof k.file !== 'string' || typeof k.sha256 !== 'string') {
      (pending ? warn : fail)(pending ? 'pending-picture' : 'key-picture', `The picture \`${id}\` has no \`file\` or no \`sha256\`.`);
      return;
    }
    const found = facts.files[k.file];
    if (found === undefined || found === null) (pending ? warn : fail)(pending ? 'pending-picture' : 'key-picture', `The picture \`${id}\` is missing: ${k.file}.`);
    else if (found !== k.sha256) (pending ? warn : fail)(pending ? 'pending-picture' : 'key-picture', `The picture \`${id}\` has changed: the sha256 of ${k.file} is ${found}, and the config records ${k.sha256}.`);
  };
  for (const [id, k] of Object.entries(keys)) checkPicture(id, k, false);
  for (const [id, k] of Object.entries(keysPending)) checkPicture(id, k, true);

  // 7. The two world files.
  for (const which of ['layout', 'inventory'] as const) {
    const path = at(raw, `world.${which}.path`);
    const sha = at(raw, `world.${which}.sha256`);
    if (typeof path !== 'string' || typeof sha !== 'string') continue;
    const found = facts.files[path];
    if (found === undefined || found === null) fail(`world-${which}`, `${path} is missing.`);
    else if (found !== sha) fail(`world-${which}`, `The sha256 of ${path} is ${found}, and \`world.${which}.sha256\` is ${sha}.`);
  }

  // 8 and 9. The clock and the rates.
  const tickHz = at(raw, 'clock.tickHz');
  const captureFps = at(raw, 'clock.captureFps');
  if (isNumber(tickHz) && isNumber(captureFps)) {
    if (!(captureFps > 0) || !Number.isInteger(tickHz / captureFps)) fail('clock-divide', `\`clock.captureFps\` (${captureFps}) does not divide \`clock.tickHz\` (${tickHz}) evenly.`);
    const filmFps = at(raw, 'film.fps');
    if (filmFps !== undefined && filmFps !== captureFps) fail('film-fps', `\`film.fps\` (${String(filmFps)}) is not equal to \`clock.captureFps\` (${captureFps}).`);
    const previewFps = at(raw, 'formats.preview.fps');
    if (previewFps !== undefined && previewFps !== captureFps) fail('preview-fps', `\`formats.preview.fps\` (${String(previewFps)}) is not equal to \`clock.captureFps\` (${captureFps}).`);
  } else if (tickHz !== undefined && captureFps !== undefined) {
    fail('clock-divide', '`clock.tickHz` and `clock.captureFps` must both be numbers.');
  }

  // The caps of the drawing buffer in a window: a ratio of 1 or more, and a whole number of pixels that holds the smallest picture.
  const maxRatio = at(raw, 'formats.window.maxPixelRatio');
  if (maxRatio !== undefined && !(isNumber(maxRatio) && maxRatio >= 1)) fail('window-caps', `\`formats.window.maxPixelRatio\` (${String(maxRatio)}) is not a number of 1 or more.`);
  const maxPixels = at(raw, 'formats.window.maxPixels');
  if (maxPixels !== undefined && !(isNumber(maxPixels) && Number.isInteger(maxPixels) && maxPixels >= SMALLEST_SIDE * SMALLEST_SIDE)) {
    fail('window-caps', `\`formats.window.maxPixels\` (${String(maxPixels)}) is not a whole number of ${SMALLEST_SIDE * SMALLEST_SIDE} or more (the smallest picture is ${SMALLEST_SIDE} x ${SMALLEST_SIDE}).`);
  }

  // 10 and 11. The film.
  const body = at(raw, 'film.bodySeconds');
  const max = at(raw, 'film.maxSeconds');
  if (isNumber(body) && isNumber(max) && body > max) fail('film-body', `\`film.bodySeconds\` (${body}) is over \`film.maxSeconds\` (${max}).`);
  const moments = at(raw, 'film.moments');
  if (moments !== undefined && !(Array.isArray(moments) && moments.length === 9)) fail('film-moments', `\`film.moments\` does not hold nine (it holds ${Array.isArray(moments) ? moments.length : 'no list'}).`);

  // 12. The largest hosted file.
  const largest = at(raw, 'budgets.site.largestFileMb');
  const hosted = at(raw, 'repo.hostedFileMaxMb');
  if (largest !== undefined && hosted !== undefined && largest !== hosted) fail('largest-file', `\`budgets.site.largestFileMb\` (${String(largest)}) is not equal to \`repo.hostedFileMaxMb\` (${String(hosted)}).`);

  // 13. A thing in messages that hands does not name.
  for (const where of ['messages.items', 'messages.neededLater']) {
    for (const m of list(at(raw, where))) {
      if (isRecord(m) && !(typeof m.thing === 'string' && m.thing in handsItems)) fail('message-thing', `\`${where}\` names the thing \`${String(m.thing)}\`, which \`hands.items\` does not name.`);
    }
  }

  // 14. Danger.
  for (const k of ['healthBar', 'gameOver']) {
    const v = at(raw, `danger.${k}`);
    if (v !== undefined && v !== false) fail(`danger-${k}`, `\`danger.${k}\` is not false.`);
  }

  // 15, 16 and 17. The quality hours and Brandon's words.
  const hours = at(raw, 'quality.hours');
  if (hours !== undefined && !isNumber(hours)) fail('quality-hours', '`quality.hours` is not a number.');
  const picked = at(raw, 'quality.pickedOn');
  if (picked !== undefined && !holdsBrandonsWords(picked)) fail('quality-picked', "`quality.pickedOn` does not hold Brandon's words with their date.");
  const lifted = at(raw, 'hold.liftedWords');
  if (lifted !== undefined && !holdsBrandonsWords(lifted)) fail('hold-lifted', "`hold.liftedWords` does not hold Brandon's own words lifting the hold on the final plan, with their date.");

  // The cases that must not fail.
  const cap = at(raw, 'elevenlabs.cap');
  const held = at(raw, 'elevenlabs.heldForNotes');
  if (!isNumber(cap)) warn('sound-cap', '`elevenlabs.cap` is not a number: no call to ElevenLabs of any kind is made.');
  if (!isNumber(held)) warn('sound-held', '`elevenlabs.heldForNotes` is not a number: no call to ElevenLabs of any kind is made.');
  if (!facts.soundPacks) warn('silent-world', 'No sound packs stand in audio/private/packs/: the world this build makes is silent.');

  if (failures.length > 0) throw new ConfigError(failures);
  return {
    config: raw as ShowcaseConfig,
    warnings,
    soundCallsAllowed: isNumber(cap) && isNumber(held),
    silentWorld: !facts.soundPacks,
  };
}

import { SMALLEST_SIDE } from './page-config.ts';

export { finalSize, SMALLEST_SIDE } from './page-config.ts';
