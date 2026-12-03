// The take that is handed to autopilot (the lead's note of 6:45 AM MT, Dec 3, 2026): a file of the site, named in
// the address. The page never makes a take; it plays the one it is handed to its end and holds there (the ruling
// of 7:25 AM MT: a played take does not start over). Pure: the path, the end and the words, with no page in them.

/** The word of the address that names the take autopilot plays: a file of the site, by its path from the page. */
export const TAKE_WORD = 'take';

/**
 * A take's path from the page: plain names with a slash between, no step up and no address of another place.
 * It ends in `.json`, or in `.json.gz` where the file is packed (the name is for a reader; the page tells a
 * packed file by its bytes, not by its name).
 */
const TAKE_PATH = /^[A-Za-z0-9_-][A-Za-z0-9._-]*(\/[A-Za-z0-9_-][A-Za-z0-9._-]*)*\.json(\.gz)?$/;

/** Whether the word names a file of the site itself. */
export const isSiteTake = (word: string): boolean => TAKE_PATH.test(word);

/** The two bytes every file packed with gzip starts with (RFC 1952, the member header's ID1 and ID2). */
const GZIP_STARTS = [0x1f, 0x8b] as const;

/** Whether the bytes of a file are packed with gzip, told by its first two bytes. A file of JSON never starts so. */
export const isPacked = (bytes: Uint8Array): boolean => bytes.length >= GZIP_STARTS.length && GZIP_STARTS.every((byte, i) => bytes[i] === byte);

/**
 * The text of a take's file from its bytes (the lead's ruling of 7:46 AM MT, Dec 3, 2026): a packed file is
 * unpacked with the reader the browser has of its own, a plain file is read as it is. The text inside is the
 * same either way, so the take, its id and its play are. A packed file that is broken throws, with the reason.
 */
export async function textOfTake(bytes: Uint8Array): Promise<string> {
  const decode = (plain: Uint8Array): string => new TextDecoder('utf-8', { fatal: true }).decode(plain);
  if (!isPacked(bytes)) return decode(bytes);
  try {
    const unpacked = new Blob([bytes as Uint8Array<ArrayBuffer>]).stream().pipeThrough(new DecompressionStream('gzip'));
    return decode(new Uint8Array(await new Response(unpacked).arrayBuffer()));
  } catch (e) {
    throw new Error(`it is packed with gzip and cannot be unpacked (${(e as Error).message || String(e)})`);
  }
}

/** What of a take says where it ends. */
export interface TakeEnds {
  inputs?: readonly { tick: number }[];
  frames?: number;
}

/**
 * The tick a handed take ends at, or null where it names none. A take's file names its frames and not its ticks.
 * Its end is the later of two: the tick of its last frame, and the tick after its last input. The performer's take
 * holds an input for every tick, so that is the walk's own end, on a frame's tick or between two; a list's take
 * holds an input only where it changes, so it ends at its last frame's tick.
 */
export function endOfTake(take: TakeEnds, tickOfFrame: (index: number) => number): number | null {
  const last = (take.inputs ?? []).reduce((most, input) => (Number.isInteger(input?.tick) && input.tick > most ? input.tick : most), -1);
  const framed = Number.isInteger(take.frames) && take.frames! > 0;
  if (!framed && last < 0) return null;
  return Math.max(last + 1, framed ? tickOfFrame(take.frames! - 1) : 0);
}

/** The take autopilot was handed: its file, whether it is loaded, the tick it ends at, and why it is not played. */
export interface Handed {
  file: string | null;
  loaded: boolean;
  endTick: number;
  fault: string | null;
  /** Whether the file came packed with gzip, and how many bytes came: both null until the file is fetched. */
  packed?: boolean | null;
  bytes?: number | null;
}

/** Whether the handed take has been played to its end. */
export const hasEnded = (handed: Handed, tick: number): boolean => handed.loaded && tick >= handed.endTick;

/** What the line of `?stats=1` says of the handed take; nothing where none was handed. */
export function handedText(handed: Handed, tick: number): string {
  if (handed.file === null) return '';
  if (handed.fault !== null) return `take ${handed.file}: not played`;
  if (!handed.loaded) return `take ${handed.file}: loading`;
  return hasEnded(handed, tick) ? `take ${handed.file}: ended at tick ${handed.endTick}` : `take ${handed.file}: playing to tick ${handed.endTick}`;
}
