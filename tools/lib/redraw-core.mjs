// The cure for a lost graphics context under `npm run determinism` (the lead's note n2590, Dec 4, 2026, point 1):
// where the page says in its own words that the graphics context was lost while a frame was drawn, the process is
// closed, a fresh one is opened, the take is loaded again and that one draw is made once more. One redraw a draw; each
// is printed and written into the run's record. A second loss on the same draw is red, and so is every other fault,
// at once: nothing else is ever tried twice.
//
// It lies here with no browser so that it can be tested alone (tests/tools/redraw-core.test.mjs).
import { readFileSync } from 'node:fs';
import { rootPath } from './config.mjs';

/** Where the page's words for a lost graphics context stand: the one line that throws them (the engine's file). */
export const LOST_WORDS_FILE = ['src', 'core', 'renderer.ts'];
const LOST_WORDS_LINE = /if \(gl\.isContextLost\(\)\) throw new Error\('([^']+)'\);/;

/**
 * The page's words for a lost graphics context, read from the file that throws them. The helper commands run in node,
 * which reads no TypeScript, so the one line is read as text; a file that no longer has the line is loud.
 */
export function lostWordsOf(text = readFileSync(rootPath(...LOST_WORDS_FILE), 'utf8')) {
  const found = LOST_WORDS_LINE.exec(text);
  if (!found) throw new Error(`${LOST_WORDS_FILE.join('/')} has no line \`if (gl.isContextLost()) throw new Error('...');\`: npm run determinism reads from it the words by which the page says that the graphics context was lost.`);
  return found[1];
}

/** Whether a fault is the page's word that the graphics context was lost: its message holds the page's words, whole. */
export const isLoss = (fault, words) => typeof words === 'string' && words.length > 0 && typeof fault?.message === 'string' && fault.message.includes(words);

/**
 * One draw, made once more where the graphics context was lost under it.
 *   draw()      makes the draw on the process that is open now and gives what was drawn
 *   afresh()    closes that process, opens a fresh one and loads the take again
 *   lost(fault) whether a fault is the page's word that the graphics context was lost
 * Gives `{ drawn, redrawn }`. A second loss on the same draw throws in words that say so; any other fault, of the
 * first draw, of the fresh process or of the second draw, is thrown as it came.
 */
export async function drawOnceMore({ draw, afresh, lost, what = 'this draw' }) {
  let first;
  try {
    return { drawn: await draw(), redrawn: false };
  } catch (fault) {
    if (!lost(fault)) throw fault;
    first = fault;
  }
  await afresh(first);
  try {
    return { drawn: await draw(), redrawn: true };
  } catch (fault) {
    if (!lost(fault)) throw fault;
    throw new Error(`the graphics context was lost twice on ${what}: once, then once more in a fresh browser process with the take loaded again. One redraw a draw is allowed, a second loss is red. The page's words: ${fault.message}`);
  }
}

/** The line a redraw prints, and the words the last line adds where a run held redraws. */
export const redrawLine = ({ process, how, index }) => `  ${`process ${process}, ${how}:`.padEnd(25)} frame ${index}  the graphics context was lost: the process closed, a fresh one opened, the take loaded again, the frame drawn once more`;
export const redrawTail = (redraws, opened) => (redraws.length === 0 ? '' : `; ${redraws.length} draw(s) made once more in a fresh process after a lost graphics context, ${opened} processes opened in all`);
