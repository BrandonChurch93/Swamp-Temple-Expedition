// What a frame of a headset's session spares (the lead's rulings SS-26, SS-27 and SS-28 of Dec 15, 2026): the
// rules, in numbers, with no drawing in them. Four keys of the config, each switched alone:
//   engine.headsetFarLimitM          a model whose nearest point lies further from the head than this is not
//                                    drawn in the eyes; 0: every model is drawn.
//   engine.headsetShadowEveryFrames  1: the sun's shadow map is drawn in every frame; 2 or more: in every Nth
//                                    frame of the session; 0: once, and kept (below).
//   engine.headsetMirror             0: the water's mirror is not drawn; 1: it is drawn for each eye.
//   engine.headsetLighterModels      1: a thing that names a file under HEADSET_SET is drawn from it while a
//                                    session runs; 0: from the file of the page's tier.
// They act on a frame of a session alone: the flat view, a still and a film frame are drawn as before, whatever
// the keys hold. How any of it looks or feels in a real headset is UNKNOWN.
//
// The map that is kept (the shadow key at 0). It is drawn in the first frame of a session, in the frame after a
// set-back or a start-again, and in the frame in which the walker's eyes stand in another area than in the frame
// before; and the things that move cast nothing into it. The drawer of the models adds one case of its own
// (./models.ts, stillMark): a model that is laid, taken away or moved for the first time makes the map be drawn
// again, since the files of a visitor's page arrive while the session runs.
import type { Ball, Box } from './moved.ts';
import type { RoofValues, RoomSpared } from './session-spare-roof.ts';

/** The name under which a thing names its lighter file for a session (`files` of a model, ./draw.ts). */
export const HEADSET_SET = 'headset';

/** The savings as they are in force. */
export interface SpareValues {
  farLimitM: number;
  shadowEveryFrames: number;
  mirror: boolean;
  lighterModels: boolean;
}

/** The four keys as the config holds them: numbers all (a key of the page's cut holds one number). */
export interface SpareKeys {
  headsetFarLimitM: number;
  headsetShadowEveryFrames: number;
  headsetMirror: number;
  headsetLighterModels: number;
}

const finiteFrom0 = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const wholeFrom0 = (n: unknown): n is number => finiteFrom0(n) && Number.isInteger(n);
const switchOf = (n: unknown): boolean | null => (n === 0 || n === false ? false : n === 1 || n === true ? true : null);

/** The savings of the config's keys. It throws, naming the key, on a value the key's note does not allow. */
export function spareValuesOf(engine: SpareKeys): SpareValues {
  if (!finiteFrom0(engine.headsetFarLimitM)) throw new Error(`engine.headsetFarLimitM is ${JSON.stringify(engine.headsetFarLimitM)}: a distance in metres, 0 (no limit) or more.`);
  if (!wholeFrom0(engine.headsetShadowEveryFrames)) throw new Error(`engine.headsetShadowEveryFrames is ${JSON.stringify(engine.headsetShadowEveryFrames)}: a whole number, 0 (once, and kept), 1 (every frame) or more (every Nth frame).`);
  const mirror = switchOf(engine.headsetMirror);
  if (mirror === null) throw new Error(`engine.headsetMirror is ${JSON.stringify(engine.headsetMirror)}: 0 (no mirror) or 1 (the mirror is drawn).`);
  const lighterModels = switchOf(engine.headsetLighterModels);
  if (lighterModels === null) throw new Error(`engine.headsetLighterModels is ${JSON.stringify(engine.headsetLighterModels)}: 0 (the tier's files) or 1 (the files named \`${HEADSET_SET}\`).`);
  return { farLimitM: engine.headsetFarLimitM, shadowEveryFrames: engine.headsetShadowEveryFrames, mirror, lighterModels };
}

/** What the page may set on the open page (its function beside the one that enters a session): the limit, the shadow number, the mirror. */
export interface SpareSet {
  farLimitM?: number;
  shadowEveryFrames?: number;
  mirror?: boolean | number;
}

/** What one frame of a session asks of the drawer: made once a frame (SessionSpare.frame) and handed to every draw of that frame. */
export interface SpareAsk {
  /** A model wholly further from the head than this is not drawn in the eyes; 0: none is left out. */
  farLimitM: number;
  /** True: the sun's shadow map is drawn in this frame. */
  shadowDue: boolean;
  /** True: the map is one that is kept (the shadow key at 0): the things that move cast nothing into it, and it is drawn again where the still things have changed. */
  shadowKept: boolean;
  /** True: the kept map is drawn anew by the page's word (a first frame, a set-back, a start-again, another area): what moved before counts as still from here. */
  anew: boolean;
  /** False: the water's mirror is not drawn. */
  mirror: boolean;
}

/**
 * Whether the sun's shadow map is drawn in a frame of a session. `everyFrames` is the key; `frame` counts the
 * session's frames from 0; `anew` is true where the kept map is asked anew (a first frame, a set-back, a
 * start-again, another area). At 1: every frame. At 2 or more: the frames whose count is a multiple of it. At 0:
 * the frames that ask it anew, and no other.
 */
export function shadowDueAt(everyFrames: number, frame: number, anew: boolean): boolean {
  if (!wholeFrom0(everyFrames)) throw new Error(`The shadow number is ${JSON.stringify(everyFrames)}: a whole number, 0 or more.`);
  if (!wholeFrom0(frame)) throw new Error(`The frame's count is ${JSON.stringify(frame)}: a whole number, 0 or more.`);
  return everyFrames === 0 ? anew : frame % everyFrames === 0;
}

/**
 * Why a frame of a session drew the sun's shadow map: one reporting word (the lead's rulings SS-31 of Dec 15,
 * 2026, row 4, and SS-33, row 10). It only reports: nothing is drawn or left out by it.
 *   first    the first frame of the session
 *   runAnew  the run was made anew before the frame: a start-again, a take that was loaded
 *   setBack  the walker was set back in a tick before the frame
 *   key      the shadow key was set on the open page before the frame
 *   area     the walker's eyes stand in another area than in the frame before
 *   count    the shadow key holds 1 or more, and the frame's count is one of its frames
 *   changed  the frame's ask named no map and the look drew one: the still things were not what they were when
 *            the kept map was drawn (a model was laid, taken away or first moved), or the look held no map
 * Where more than one holds in a frame the word is the first of them in this order.
 */
export type MapWhy = 'first' | 'runAnew' | 'setBack' | 'key' | 'area' | 'count' | 'changed';
/** The words, in the order above. */
export const MAP_WHYS: readonly MapWhy[] = ['first', 'runAnew', 'setBack', 'key', 'area', 'count', 'changed'];
/** What the page may be told before a frame that makes a kept map be drawn anew. */
export type AgainWhy = 'runAnew' | 'setBack';

/**
 * The word of a frame's report: null where the frame drew no map; the ask's own cause where it named one; and
 * `changed` where the ask named none and the look drew a map all the same.
 */
export function mapWhy(drawn: boolean, asked: MapWhy | null): MapWhy | null {
  return drawn ? asked ?? 'changed' : null;
}

/** The savings of an open page through its session: what is in force, and what each frame asks. */
export class SessionSpare {
  private now: SpareValues;
  private count = 0;
  private area: string | null = null;
  private asked = false;
  private askedBy: MapWhy | null = null;
  private cause: MapWhy | null = null;

  constructor(values: SpareValues) {
    this.now = { ...values };
  }

  /** The values in force. */
  get values(): SpareValues {
    return { ...this.now };
  }

  /**
   * Sets what is named and leaves the rest: the page's function. It throws on a value a key would not hold, and
   * changes nothing then. A new shadow number makes the next frame draw the map, so that a kept map is one that
   * was drawn as a kept one.
   */
  set(to: SpareSet): SpareValues {
    const next = spareValuesOf({
      headsetFarLimitM: to.farLimitM ?? this.now.farLimitM,
      headsetShadowEveryFrames: to.shadowEveryFrames ?? this.now.shadowEveryFrames,
      headsetMirror: to.mirror === undefined ? Number(this.now.mirror) : Number(to.mirror),
      headsetLighterModels: Number(this.now.lighterModels),
    });
    if (next.shadowEveryFrames !== this.now.shadowEveryFrames) this.told('key');
    this.now = next;
    return this.values;
  }

  /** A session is entered: its frames are counted from 0, and its first frame draws the map. */
  begin(): void {
    this.count = 0;
    this.area = null;
    this.asked = false;
    this.askedBy = null;
    this.cause = null;
  }

  /** The walker was set back, or the walk was started again: the next frame draws the kept map anew. `why` names which, for the report alone. */
  again(why: AgainWhy = 'runAnew'): void {
    this.told(why);
  }

  /** The next frame is asked to draw the kept map anew; of the causes told since the last frame the first in the order of the words is kept. */
  private told(why: MapWhy): void {
    this.asked = true;
    if (this.askedBy === null || MAP_WHYS.indexOf(why) < MAP_WHYS.indexOf(this.askedBy)) this.askedBy = why;
  }

  /**
   * Why the frame asked last (frame) draws the sun's shadow map, by the page's word: null where that ask names no
   * map, and before a frame was asked. The ask itself holds no such word: it only reports.
   */
  get why(): MapWhy | null {
    return this.cause;
  }

  /** What this frame of the session asks. `area` names the area the walker's eyes stand in, null where in none. Called once a frame. */
  frame(area: string | null): SpareAsk {
    const { farLimitM, shadowEveryFrames, mirror } = this.now;
    const shadowKept = shadowEveryFrames === 0;
    const anew = shadowKept && (this.count === 0 || this.asked || area !== this.area);
    const shadowDue = shadowDueAt(shadowEveryFrames, this.count, anew);
    this.cause = !shadowDue ? null : !shadowKept ? 'count' : this.count === 0 ? 'first' : this.asked ? this.askedBy ?? 'runAnew' : 'area';
    this.area = area;
    this.asked = false;
    this.askedBy = null;
    this.count += 1;
    return { farLimitM, shadowDue, shadowKept, anew, mirror };
  }
}

/**
 * What a sample of a look is handed in a frame of a session that spares (`spared` of SampleContext,
 * ./renderer.ts): left out in every other draw. A look that draws the sun's shadow map and the water's mirror
 * reads it; a look that reads nothing of it draws as before.
 */
export interface SampleSpared {
  /** False: the shadow map that stands is kept, and none is drawn in this sample. A look that holds no map yet draws one all the same. */
  shadowDue: boolean;
  /**
   * Called by the look just before it draws the shadow map; what it gives back is called once the map is drawn.
   * Where the map is a kept one, the things that move are hidden between the two, so that they cast nothing.
   */
  forShadow(): () => void;
  /**
   * Called by the look once the shadow map stands, before the eye's own passes (the mirror, the world); what it
   * gives back is called after them. The models beyond the far limit are hidden between the two: they are in the
   * shadow map and not in the eye.
   */
  forEye(): () => void;
  /** False: the water's mirror is not drawn; the water mirrors the one colour of the fog. */
  mirror: boolean;
  /** For a room: there only where the drawer was told what a session spares under the roof (./session-spare-roof.ts). */
  room?: RoomSpared;
}

/** How far the nearest point of a ball or a box lies from a place, in metres: 0 where the place is inside it. */
export function nearestM(from: readonly number[], round: Ball | Box): number {
  if (round.length === 4) return Math.max(0, Math.hypot(round[0] - from[0], round[1] - from[1], round[2] - from[2]) - round[3]);
  let sum = 0;
  for (let k = 0; k < 3; k += 1) {
    const out = Math.max(round[k] - from[k], 0, from[k] - round[k + 3]);
    sum += out * out;
  }
  return Math.sqrt(sum);
}

/** True where a thing is left out by the far limit: a limit over 0, and the thing's nearest point further than it. At the limit itself it is drawn. */
export function beyondLimit(from: readonly number[], round: Ball | Box, limitM: number): boolean {
  return limitM > 0 && nearestM(from, round) > limitM;
}

/**
 * The name of the box a place stands in: of the boxes that hold it, the smallest (the escape's box holds all the
 * others); two as small: the one whose name sorts first. Null where none holds it. The boxes are the layout's,
 * one an area, by the area's unit (ViewCameras.unitBoxes, ./view-camera.ts): the rule the look finds its area by.
 */
export function boxNameAt(boxes: Readonly<Record<string, { min: readonly number[]; max: readonly number[] }>>, p: readonly number[]): string | null {
  const size = (b: { min: readonly number[]; max: readonly number[] }): number => (b.max[0] - b.min[0]) * (b.max[1] - b.min[1]) * (b.max[2] - b.min[2]);
  let found: string | null = null;
  for (const name of Object.keys(boxes).sort()) {
    const b = boxes[name];
    if ([0, 1, 2].some((i) => p[i] < b.min[i] || p[i] > b.max[i])) continue;
    if (found === null || size(b) < size(boxes[found])) found = name;
  }
  return found;
}

/** What the last frame of a session spared, as the drawer says it once the frame is drawn: how many models the far limit left out of the eyes, and whether the look drew the sun's shadow map in that frame. */
export interface SessionSpared {
  hidden: number;
  shadowDrawn: boolean;
}

/** What the maker of a sample's savings asks of the drawer of the models (./models.ts), handed by the drawer of the frame: this file draws nothing and imports no drawing. */
export interface SpareModels<Root extends { visible: boolean }> {
  /** The mark of the still things: another number once a model was laid, taken away or first moved (ModelsDrawer.stillMark). */
  stillMark(): number;
  /** What moved before counts as still from here (ModelsDrawer.calm). */
  calm(): void;
  /** The things that move: the animals, the hands, and what was laid elsewhere than it stood (ModelsDrawer.movers). */
  movers(): readonly Root[];
  /** The models wholly further from a place than a limit (ModelsDrawer.beyond). */
  beyond(from: readonly number[], limitM: number): readonly Root[];
}

/**
 * The maker of what a look's sample is handed in a frame of a session that spares (SampleSpared), from the frame's
 * ask. It keeps what the drawer of the frame would else have to know of the sun's shadow map: whether this frame
 * draws it, found once for an ask so that a frame drawn twice is drawn alike, and the mark of the still things as
 * they stood when the map was last drawn. The drawer hands it the models and the head; it hides and shows roots
 * and does nothing else.
 */
export class SampleSpare<Root extends { visible: boolean }> {
  private ask: SpareAsk | null = null;
  private due = false;
  private mark: number | null = null;
  private told: SessionSpared | null = null;
  private roof: RoofValues | null = null;

  /**
   * What the frames of a session spare under the roof from here on (./session-spare-roof.ts): null, and until it
   * is told, a room's sample is handed nothing of it and is drawn as before.
   */
  underRoof(values: RoofValues | null): void {
    this.roof = values === null ? null : { ...values };
  }

  /** What the last frame spared: null where it was asked nothing since `forget`. */
  get said(): SessionSpared | null {
    return this.told;
  }

  /** A frame begins: nothing is said of it yet. */
  forget(): void {
    this.told = null;
  }

  /**
   * The sample's part for a frame. `models` is null where the drawer has none; `head` is where the head stands,
   * in the world: both eyes leave out the same models.
   */
  of(ask: SpareAsk, models: SpareModels<Root> | null, head: readonly number[]): SampleSpared {
    if (ask !== this.ask) {
      this.ask = ask;
      if (ask.anew) models?.calm();
      // A kept map is drawn again where the still things are not what they were when it was drawn.
      this.due = ask.shadowDue || (ask.shadowKept && models !== null && models.stillMark() !== this.mark);
    }
    const far = models !== null && ask.farLimitM > 0 ? models.beyond(head, ask.farLimitM) : [];
    const told: SessionSpared = { hidden: 0, shadowDrawn: false };
    this.told = told;
    const hide = (roots: readonly Root[]): (() => void) => {
      const shown = roots.filter((root) => root.visible);
      for (const root of shown) root.visible = false;
      return () => {
        for (const root of shown) root.visible = true;
      };
    };
    const roof = this.roof;
    return {
      shadowDue: this.due,
      mirror: ask.mirror,
      forShadow: () => {
        told.shadowDrawn = true;
        this.mark = models?.stillMark() ?? null;
        // Into a map that is kept the things that move cast nothing.
        return ask.shadowKept && models !== null ? hide(models.movers()) : () => undefined;
      },
      forEye: () => {
        told.hidden = far.length;
        return hide(far);
      },
      // Under the roof: the room's own limit, asked where a room is drawn, and whether its water's mirror is drawn.
      ...(roof === null ? {} : {
        room: {
          mirror: roof.mirror,
          forEye: () => {
            const beyond = models !== null && roof.farLimitM > 0 ? models.beyond(head, roof.farLimitM) : [];
            told.hidden = beyond.length;
            return hide(beyond);
          },
        },
      }),
    };
  }
}
