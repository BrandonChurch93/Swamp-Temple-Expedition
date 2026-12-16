// What a frame of a headset's session spares under the roof (the lead's rulings SS-31 of Dec 15, 2026, rows 7 and
// 8, and SS-32, row 4): the rules, in numbers, with no drawing in them. Two keys of the config, each switched
// alone, beside the four of the open sky (./session-spare.ts):
//   engine.headsetRoomFarLimitM  under the roof, a model whose nearest point lies further from the head than this
//                                is not drawn in the eyes; 0: every model is drawn.
//   engine.headsetRoomMirror     0: the mirror of a room's water is not drawn; 1: it is drawn for each eye.
// Under the roof: where the look draws a room, which is every area that does not stand under the open sky, the
// escape among them, whose box spans the whole world. They act on a frame of a session alone: the flat view, a
// still and a film frame are drawn as before, whatever the keys hold. How any of it looks or feels in a real
// headset is UNKNOWN.

/** The savings under the roof as they are in force. */
export interface RoofValues {
  farLimitM: number;
  mirror: boolean;
}

/** The two keys as the config holds them: numbers both (a key of the page's cut holds one number). */
export interface RoofKeys {
  headsetRoomFarLimitM: number;
  headsetRoomMirror: number;
}

const finiteFrom0 = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const switchOf = (n: unknown): boolean | null => (n === 0 || n === false ? false : n === 1 || n === true ? true : null);

/** The savings of the config's two keys. It throws, naming the key, on a value the key's note does not allow. */
export function roofValuesOf(engine: RoofKeys): RoofValues {
  if (!finiteFrom0(engine.headsetRoomFarLimitM)) throw new Error(`engine.headsetRoomFarLimitM is ${JSON.stringify(engine.headsetRoomFarLimitM)}: a distance in metres, 0 (no limit) or more.`);
  const mirror = switchOf(engine.headsetRoomMirror);
  if (mirror === null) throw new Error(`engine.headsetRoomMirror is ${JSON.stringify(engine.headsetRoomMirror)}: 0 (no mirror) or 1 (the mirror is drawn).`);
  return { farLimitM: engine.headsetRoomFarLimitM, mirror };
}

/** What the page may set on the open page (its function beside the one that sets the savings of the open sky): the limit, the mirror. */
export interface RoofSet {
  farLimitM?: number;
  mirror?: boolean | number;
}

/** The names the page's function sets, in the order its words name them. */
export const ROOF_SET_NAMES: readonly (keyof RoofSet)[] = ['farLimitM', 'mirror'];

/** The savings under the roof of an open page: what is in force. No frame is counted here: a room keeps no map. */
export class RoofSpare {
  private now: RoofValues;

  constructor(values: RoofValues) {
    this.now = { ...values };
  }

  /** The values in force. */
  get values(): RoofValues {
    return { ...this.now };
  }

  /** Sets what is named and leaves the rest: the page's function. It throws on a value a key would not hold, and changes nothing then. */
  set(to: RoofSet): RoofValues {
    this.now = roofValuesOf({
      headsetRoomFarLimitM: to.farLimitM ?? this.now.farLimitM,
      headsetRoomMirror: to.mirror === undefined ? Number(this.now.mirror) : Number(to.mirror),
    });
    return this.values;
  }
}

/**
 * What a sample of a look is handed for a room in a frame of a session that spares under the roof (`room` of
 * SampleSpared, ./session-spare.ts): left out where the drawer was told no such savings, and in every draw that is
 * no frame of a session. A look that draws a room and its water's mirror reads it; a look that reads nothing of it
 * draws as before.
 */
export interface RoomSpared {
  /** False: the mirror of the room's water is not drawn; the water mirrors what the mirror is cleared to. */
  mirror: boolean;
  /**
   * Called by the look before the eye's own passes of a room (the mirror of its water, the room); what it gives
   * back is called after them. The models beyond the room's far limit are hidden between the two.
   */
  forEye(): () => void;
}
