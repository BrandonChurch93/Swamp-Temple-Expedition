// A run that the machine ended is run once more (the lead's note n2770 of Dec 4, 2026: a red that an ended browser
// made is no red of the work, and no green either; that file is run again). Two ends are the machine's here: the
// browser, its context or its page closed under the test, and the graphics context lost while a frame was drawn,
// which the engine names itself and answers with "draw it again" (src/core/renderer.ts). MEASURED by
// scenes_near_builder inside two of its whole runs (Dec 4, 2026, 11:15 PM MT and Dec 5, 2026, 12:37 AM MT): the
// reading test of the hands ended so, every other test passed, and that test alone passed right after.
// Once more, and no third time; every other failure is thrown as it came, at once. What is said when a run is
// taken again goes to the test's output, so that no second run hides in a green.

/** The words by which an end of the machine's is known: the browser's own, and the engine's (held to its source by the test beside this file). */
export const MACHINE_ENDS = ['Target page, context or browser has been closed', 'The graphics context was lost while this frame was drawn'];

/** Whether this failure is an end of the machine's and none of the work's. */
export const endedByTheMachine = (error) => {
  const text = String(error?.message ?? error);
  return MACHINE_ENDS.some((end) => text.includes(end));
};

/**
 * Runs `work`. Where the machine ended it, `again` makes ready anew and `work` runs once more: its result, or
 * its failure, stands. `work` is given how many runs came before it (0, then 1).
 */
export const onceMore = async (work, again, say = (line) => console.warn(line)) => {
  try {
    return await work(0);
  } catch (error) {
    if (!endedByTheMachine(error)) throw error;
    say(`ended by the machine and run once more: ${String(error?.message ?? error).split('\n')[0]}`);
    await again(error);
    return work(1);
  }
};
