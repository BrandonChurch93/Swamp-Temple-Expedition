// The question to the page whether its drawing context fell (the lead's ruling FC-7 of Dec 14, 2026, point 4; FC-8,
// point 5). A graphics process that falls takes the canvas's context with it, and what is read back from the canvas
// then is one value in every pixel: a still of that kind was written as a reference on Dec 14, 2026, and no step asked.
//
// The question is the tool's own call into the page and the canvas's own answer; nothing of the page's code is
// changed. Two things are asked of the canvas #view: whether its context is lost now (isContextLost), and how often
// the canvas itself said, since the tool's first question, that its context was lost or given back (the canvas's own
// events webglcontextlost and webglcontextrestored, counted by a listener the tool lays at its first question and
// which stops nothing). The count is there because a context lost and given back between two questions is never met
// lost by a question. So the first question is asked behind the door, before the first frame, and one behind every
// frame, behind the reading of the hands.
//
// Pixels are no part of this: a frame of the film may rightly be all black at a fade. The page's answer is the check.

/** The canvas the page draws on (src/main.ts: the element `view`). */
export const CANVAS = '#view';

/** The page's drawing context fell, or the page gave no answer on it: what was drawn is not trusted and nothing of it is written. */
export class ContextFell extends Error {
  constructor(words, answer) {
    super(words);
    this.name = 'ContextFell';
    this.answer = answer;
  }
}

/** Run in the page, on the canvas: its own answer. It reads; the listeners it lays once count and stop nothing. */
/* v8 ignore next 12 */
function canvasAnswer(canvas) {
  const key = '__toolContextWatch';
  let watch = canvas[key];
  const laid = watch === undefined;
  if (laid) {
    watch = { losses: 0, backs: 0 };
    canvas.addEventListener('webglcontextlost', () => { watch.losses += 1; });
    canvas.addEventListener('webglcontextrestored', () => { watch.backs += 1; });
    Object.defineProperty(canvas, key, { value: watch, enumerable: false });
  }
  const gl = canvas.getContext('webgl2');
  return { context: gl ? 'webgl2' : null, lost: gl ? gl.isContextLost() : null, losses: watch.losses, backs: watch.backs, laid };
}

/**
 * Asks the page. Returns { asked: true, context, lost, losses, backs, laid } where the page was asked, and
 * { asked: false, why } where the page handed in takes no question of this kind (it has no `$eval`: the stand-in page
 * of a test; a page of the browser always has it). A page that is asked and does not answer throws ContextFell.
 */
export async function contextOf(session) {
  const page = session?.page;
  if (typeof page?.$eval !== 'function') return { asked: false, why: 'the page handed in takes no question on its canvas (a stand-in page)' };
  let answer;
  try {
    answer = await page.$eval(CANVAS, canvasAnswer);
  } catch (error) {
    throw new ContextFell(`the page gave no answer on its drawing context (the canvas ${CANVAS}): ${error?.message ?? error}`, null);
  }
  return { asked: true, context: answer?.context ?? null, lost: answer?.lost ?? null, losses: answer?.losses ?? null, backs: answer?.backs ?? null, laid: answer?.laid === true };
}

/** Null where the answer says the context held since the tool's first question; else the words of what it says. Not asked is null. */
export function contextFault(answer) {
  if (!answer?.asked) return null;
  if (answer.context === null) return `the canvas ${CANVAS} has no WebGL2 context to ask`;
  if (answer.lost !== false && answer.lost !== true) return 'the canvas did not say whether its drawing context is lost';
  if (!Number.isInteger(answer.losses) || !Number.isInteger(answer.backs)) return 'the canvas did not say how often its drawing context was lost';
  const told = [];
  if (answer.lost) told.push('its drawing context is lost now');
  if (answer.losses > 0) told.push(`its drawing context was lost ${answer.losses} time(s) since the tool's first question`);
  if (answer.backs > 0) told.push(`its drawing context was given back ${answer.backs} time(s) since the tool's first question`);
  return told.length ? `the canvas says ${told.join(', and ')}` : null;
}

/** The answer in a row of words, for a command that says it. */
export function contextWords(answer) {
  if (!answer?.asked) return `not asked: ${answer?.why ?? 'no page'}`;
  return contextFault(answer) ?? `held (the canvas's own answer: not lost; lost 0 times and given back 0 times since the tool's first question)`;
}

/**
 * The guard. Asks the page and throws ContextFell where the context fell or the page gave no answer; `where` names the
 * moment in the words of the caller ("behind frame 45", "before the first frame"). Returns the answer.
 */
export async function contextHolds(session, where) {
  const answer = await contextOf(session);
  const fault = contextFault(answer);
  if (fault) throw new ContextFell(`The page's drawing context fell (asked ${where}): ${fault}. What was drawn is not trusted: nothing of it is written or kept. The graphics process of the browser fell or was started anew; run the step again.`, answer);
  return answer;
}

/**
 * Null where the pixels of a still differ somewhere; else the words: every pixel has one value. `picture` is a decoded
 * PNG ({ width, height, channels, data }: tools/lib/png.mjs). For the steps that draw one still to be compared or kept
 * as a reference alone: a frame of the film may rightly be of one value, and is asked of by the question above.
 */
export function oneValueWords(picture) {
  const { data, channels } = picture;
  if (!data || !Number.isInteger(channels) || channels < 1 || data.length < channels) return 'the still holds no pixels';
  for (let i = channels; i < data.length; i += 1) if (data[i] !== data[i % channels]) return null;
  return `every pixel of the still has one value (${Array.from(data.subarray(0, channels)).join(', ')}): nothing was drawn into it`;
}
