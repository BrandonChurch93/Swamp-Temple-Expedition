// A row of words before each call into the page, for a step that must say where it stood when the page fell (the lead's
// rulings of Dec 14, 2026: on the trial of npm run render:reference, and FC-8, point 2). This file knows no call of the
// page by name: its caller hands it each step as a function, and it says a row of words before whatever it is handed.
// So the calls themselves stand in the caller's own text, beside the door they are drawn behind.

/**
 * The session with a writer of rows on it. `step(words, run)` says the row and then runs `run`, handing its answer and
 * its fault on as they come: where a call never comes back, the last row names it. Beside it the page's own
 * `evaluate` says a row before each call the caller makes by itself (a word handed in: the change of the tier; else the
 * reading of its state); a call made inside a step says no second row. The page's `$eval`, where it has one, is handed
 * on as it is and says no row by itself: its caller hands it in as a step. Nothing else of the page is handed on.
 */
export function telling({ session, say }) {
  const call = (words) => say(`next call into the page: ${words}`);
  let inside = 0;
  const step = async (words, run) => { call(words); inside += 1; try { return await run(); } finally { inside -= 1; } };
  const page = session?.page;
  const evaluate = (fn, arg) => { if (inside === 0) call(typeof arg === 'string' ? `the page's own, with the word ${arg} (the change of the tier)` : 'the page\'s own, the reading of its state'); return page.evaluate(fn, arg); };
  const ofElement = typeof page?.$eval === 'function' ? { $eval: (...given) => page.$eval(...given) } : {};
  return { ...session, step, close: () => session.close(), ...(page ? { page: { evaluate, ...ofElement } } : {}) };
}
