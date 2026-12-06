// The presets (kit/05-ARCHITECTURE.md, The state): the named states the walk can enter by. An address
// may name one. A bad value is repaired to the nearest good one with a console note; it never fails a visitor.
// A preset is a name only until the state behind it exists: `built` says which, from the seam to the one
// state (./world.ts). The set-back points come from the walk, by the names it gives them, where the page
// has a state; a page with none lists none. So do the states that a preset of their own name starts the world
// in (the seam's `enters`: the fight of the root hall): the walk names them, and they stand last in the list.

export interface Preset {
  name: string;
  what: string;
  /** False while the state behind the name does not exist yet, or no folder hands in what it shows. */
  built: boolean;
  /** Why it is not built, in one line. Left out where it is. */
  why?: string;
}

// The names below are this file's to give: kit/05-ARCHITECTURE.md, The state, has `src/capture/presets.ts` name
// the presets (the start, the start of every unit, every set-back point, the look sample before and after the
// walker's work on it, and the start of the escape). The config holds none of them. Each stands here once, and
// whoever needs one imports it.

/** The name of the preset every list starts with, and the one an address that names none gets. */
export const START_PRESET = 'start';
/** What follows the look sample's unit, and a dot, in the names of its two presets: before the walker's work on it, and after. */
export const LOOK_SAMPLE_BEFORE = 'before';
export const LOOK_SAMPLE_AFTER = 'after';
/** The name of the preset at the start of the escape. */
export const ESCAPE_START_PRESET = 'escape.start';

/** The names: from the config's units, and last what the walk names itself: the set-back points (the seam's `setBacks`), then the states a preset of their own name enters (its `enters`). */
export function presetList(units: readonly string[], lookSample: string | null, setBacks: readonly Pick<Preset, 'name' | 'what'>[] = []): Preset[] {
  const list: Preset[] = [{ name: START_PRESET, what: 'the start: the landing', built: false }];
  for (const unit of units) list.push({ name: unit, what: `the start of the unit ${unit}`, built: false });
  if (lookSample) {
    list.push({ name: `${lookSample}.${LOOK_SAMPLE_BEFORE}`, what: 'the look sample before the walker\'s work on it', built: false });
    list.push({ name: `${lookSample}.${LOOK_SAMPLE_AFTER}`, what: 'the look sample after the walker\'s work on it', built: false });
  }
  list.push({ name: ESCAPE_START_PRESET, what: 'the start of the escape', built: false });
  for (const back of setBacks) if (!list.some((p) => p.name === back.name)) list.push({ name: back.name, what: back.what, built: false });
  return list;
}

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const keep = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = keep;
    }
  }
  return row[b.length];
}

/** The nearest good name to a value, and whether it had to be repaired. */
export function nearest(value: string | null | undefined, good: readonly string[], fallback: string): { value: string; repaired: boolean } {
  if (value === null || value === undefined || value === '') return { value: fallback, repaired: false };
  if (good.includes(value)) return { value, repaired: false };
  const low = value.toLowerCase();
  let best = fallback;
  let bestD = Infinity;
  for (const g of good) {
    const d = g.toLowerCase().startsWith(low) ? 0.5 : distance(low, g.toLowerCase());
    if (d < bestD) {
      bestD = d;
      best = g;
    }
  }
  return { value: best, repaired: true };
}
