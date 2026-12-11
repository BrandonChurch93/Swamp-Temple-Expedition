// The proofs' switch for the ticks of one drawn frame (the lead's ruling, the deputy's note n3887 of Dec 10,
// 2026). A slow machine runs slow: one drawn frame runs at most `clock.maxCatchUpTicks` ticks, and that is the
// number people get. A proof that draws by software takes seconds for a frame, so a walk of a minute takes it
// hours. For proofs only, the address of a live page at a desktop may lift that most for that load:
// `catchup=<ticks>`, a whole number above the config's and at most 600 (more is taken as 600). Absent, it is
// the config's. Capture, a take, the film
// and a headset ignore it. What was taken is told by `info().catchUp`, so that the evidence names it.

/** The word of the address. */
export const CATCH_UP_WORD = 'catchup';

/** The most a load may ask: ten seconds of the world in one drawn frame at 60 ticks a second. What is asked above it is taken as this. */
export const CATCH_UP_TOP = 600;

/** What the address gave for the most ticks of one drawn frame. */
export interface CatchUp {
  word: string;
  /** The most ticks the page's own frame runs. */
  most: number;
  /** The config's `clock.maxCatchUpTicks`. */
  configured: number;
  /** Whether the address lifted it for this load. */
  lifted: boolean;
  /** The value as the address has it; null where the address does not have the word. */
  asked: string | null;
  /** What the console is told; null where there is nothing to tell. */
  note: string | null;
}

/**
 * Reads the switch. `search` is the address's query, `mode` the mode the page took, `device` the address's
 * `device` word (null where it has none), `configured` the config's most.
 */
export function catchUpOf(search: string, mode: string, device: string | null, configured: number): CatchUp {
  const asked = new URLSearchParams(search).get(CATCH_UP_WORD);
  const kept = { word: CATCH_UP_WORD, most: configured, configured, lifted: false, asked };
  if (asked === null) return { ...kept, note: null };
  const said = `${CATCH_UP_WORD}="${asked}"`;
  if (mode !== 'live') return { ...kept, note: `${said} is ignored: it is for the proofs of a live page at a desktop only; ${mode} runs at most ${configured} ticks for a drawn frame.` };
  if (device === 'headset') return { ...kept, note: `${said} is ignored: it is for the proofs of a live page at a desktop only; a headset runs at most ${configured} ticks for a drawn frame.` };
  const n = /^\d+$/.test(asked) ? Number(asked) : Number.NaN;
  if (!Number.isSafeInteger(n) || n <= configured) return { ...kept, note: `${said} is not a whole number of ticks above the config's ${configured}; using ${configured}.` };
  if (n > CATCH_UP_TOP) return { ...kept, most: CATCH_UP_TOP, lifted: true, note: `${said} is over ${CATCH_UP_TOP}, the most a load may ask: it lifts the most ticks of one drawn frame from ${configured} to ${CATCH_UP_TOP} for this load. It is for proofs only: people get ${configured}.` };
  return { ...kept, most: n, lifted: true, note: `${said} lifts the most ticks of one drawn frame from ${configured} to ${n} for this load. It is for proofs only: people get ${configured}.` };
}
