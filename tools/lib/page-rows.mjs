// A row of words before each call into the page, for a step that must say where it stood when the page fell
// (the lead's ruling of Dec 14, 2026, on the trial of npm run render:reference). It makes no call of its own.

/**
 * The page's side with a row of words before each call into the page: the load of a take, the drawing of a frame, and
 * each call of the page's own (the change of the tier, the reading of its state). The calls themselves are handed on
 * as they come and their answers and faults as they are: where a call never comes back, the last row names it.
 * The capture module is handed the session itself, so a call it makes inside a load or a frame says no second row.
 */
export function telling({ capture, session, say }) {
  const call = (words) => say(`next call into the page: ${words}`);
  const page = session?.page;
  return {
    capture: { ...capture, loadTake: (_told, ...rest) => { call('the load of the take'); return capture.loadTake(session, ...rest); }, drawFrame: (_told, index) => { call(`the drawing of frame ${index}`); return capture.drawFrame(session, index); } },
    session: !page ? session : { ...session, close: () => session.close(), page: { evaluate: (fn, arg) => { call(typeof arg === 'string' ? `the page's own, with the word ${arg} (the change of the tier)` : 'the page\'s own, the reading of its state'); return page.evaluate(fn, arg); } } },
  };
}
