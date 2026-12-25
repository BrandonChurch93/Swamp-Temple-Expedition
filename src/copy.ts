// The page's words (kit/02-SUBJECT.md, The page: "The page's words live in `src/copy.ts` and the config; no em
// dashes or exclamation points."). Every sentence, label and name that the visitor's page itself says stands
// here, once. The name of the piece is the config's (`name`); index.html holds it in its title and in its
// noscript line, and the words that must be painted before any script has run (the loading line, the old
// panel's two labels, the noscript line) stand in index.html as letters as well: tests/core/copy.test.ts holds
// them equal to these, letter for letter. The words of the first view (src/capture/first-view.ts) are written
// into the page by its script, from here. This file reads no device and no state, and imports nothing: it runs
// in node as it runs on the page.
//
// Not here, and where they are: the words of the tells that the walk itself gives (the pause, the ending, the
// picture that is lost, the list of the keys) stand with their code under src/capture/, and the lines of the
// hints in src/core/hints.json. The lines of the keys in How to move are the code's own (src/capture/desktop.ts,
// keyLines). The lines of the Credits are cut from CREDITS.md when the site is built (src/build/credits.ts).

/**
 * What the page says from its first paint until the world is ready; index.html holds the same words. It is true
 * at every address before any script has run: it says that the place loads, and nothing of how the walk starts.
 */
export const LOADING_WORDS = 'The swamp is loading: about 165 MB, a minute or more.';

/**
 * The count of the world's model files beside the loading line, in an element of its own (index.html,
 * `#loadingFiles`; the lead's word SP-6 of Dec 14, 2026, point 2). The script puts the numbers in for the names in
 * braces (src/capture/loading.ts, filesLine). What is counted is the files of the models alone (src/core/models.ts,
 * fileCounts), not the sheets and tables beside them, and the sentence says so (the lead's word SP-11 of Dec 14,
 * 2026, point 2). The second sentence is added only where a file failed.
 */
export const FILES_LOADED_WORDS = '{loaded} of {files} model files loaded.';
export const FILES_NOT_LOADED_WORDS = '{failed} did not load.';

/** After the models load, while the visitor still waits for the first view. */
export const PREPARING_SCENE_WORDS = 'Preparing the scene.';
export const DRAWING_FIRST_VIEW_WORDS = 'Drawing the first view.';

/** What the script adds to the loading line where no first view stands (an address of the review menu, mode=live): there the walk starts by itself. */
export const STARTS_BY_ITSELF_WORDS = 'The walk starts by itself when it is ready.';

/** The walk itself, distinct from its list of controls. */
export const WALK_VIEW_WORDS = 'Expedition walk';

/** The list during a walk, and its guide when it needs more than one page. */
export const WALK_KEYS_WORDS = 'Walking controls';
export const PAGE_KEYS_WORDS = 'H hides. Page Up/Down scroll. Home/End jump.';

/** The one main button of the first view (kit/02-SUBJECT.md, The page; the planner's call, Dec 1, 2026). */
export const BEGIN_WORDS = 'Begin the expedition';

/** The two small buttons under it (kit/02-SUBJECT.md, The page). */
export const HOW_TO_MOVE_WORDS = 'How to move';
export const CREDITS_WORDS = 'Credits';

/** The link under the lines of the Credits: it opens the file of the built site that holds each package's licence whole (src/build/notices.ts). */
export const NOTICES_LINK_WORDS = 'The licences of these packages, in full';

/** The small button beside Begin where the browser offers a headset session: it starts the walk on the flat screen and asks no session. */
export const ON_THIS_SCREEN_WORDS = 'Walk on this screen instead';

/** What the first view's polite live region says at the frame where the loading line goes: Begin can be pressed now. */
export const READY_WORDS = 'The walk is ready.';
export const PICTURE_WAIT_WORDS = 'Please wait for the picture to return before you begin.';
export const PICTURE_LOST_WORDS = 'The picture is lost for a moment, and the world waits for it. If it does not come back, load the page again.';

/**
 * The one sentence of a phone or a tablet (kit/02-SUBJECT.md, The page), where the world is not loaded. It names
 * both ways in, and so stays true in a headset's browser that is not allowed a session where the page lies. It
 * begins with the config's `name`.
 */
export const WALKED_ELSEWHERE_WORDS = "Swamp Temple Expedition is walked at a computer with keys and a mouse, or in a headset's own browser.";

/**
 * Why no headset session can start here, where the browser has a headset interface and this page may not use it
 * (src/capture/why-no-session.ts, case b; the lead's words SP-8, SP-28 and SP-29 of Dec 14, 2026). Each says what
 * the page has read and gives no cause it has not read:
 *   IN_ANOTHER_PAGE_WORDS where the page stands inside another page; the link beside it, with the words
 *     OPEN_BY_ITSELF_WORDS, holds the page's own address and opens it in a tab of its own;
 *   POLICY_FORBIDS_WORDS where the page is the top page and its policy was read as forbidding the feature;
 *   BROWSER_REFUSED_WORDS where the page is the top page and the browser refused the question.
 * No link stands beside the last two. None is said in place of a walk: at a computer the flat walk begins as it
 * does elsewhere.
 */
export const IN_ANOTHER_PAGE_WORDS = 'This address is shown inside another page, and there it cannot start a headset session.';
export const OPEN_BY_ITSELF_WORDS = 'Open this address in a tab of its own';
export const POLICY_FORBIDS_WORDS = 'The policy of this page does not allow it to start a headset session.';
export const BROWSER_REFUSED_WORDS = 'This browser refused to say whether a headset session can start at this address.';

/** What the still of the first view is, for a reader that sees no picture (its alt text). */
export const STILL_ALT_WORDS = 'A still of the landing, where the walk begins.';

/** How to move: the two heads of its lines. Under the first stand the lines of the keys, as the code gives them. */
export const AT_A_COMPUTER_WORDS = 'At a computer, with keys and a mouse';
export const IN_A_HEADSET_WORDS = 'In a headset';

/**
 * How to move, in a headset: what src/capture/headset.ts does with what a session tracks, and nothing else.
 * The sides are the ones of src/capture/hand-side.ts (the main hand on the right); a test holds them equal.
 */
export const HEADSET_LINES = [
  'The head and the hands are where the headset tracks them.',
  'The left stick walks: pushed away from the walker is forward.',
  'The right stick turns the walker: by one snap at a push, or smoothly with Smooth turning switched on.',
  "A controller's squeeze closes the hand that holds it, and so does a bare hand's pinch.",
  'Hold the lower face button on the right controller to duck. Release it to rise.',
  'Press the upper button on the right controller to switch between snap and smooth turning.',
  'Press the upper button on the left controller to pause. Press it again to resume.',
];

/** The one button of the old start panel (index.html, `#enter`): it enters a session in a headset. */
export const ENTER_HEADSET_WORDS = 'Enter with a headset';

/** The label of the old start panel's one box (index.html, `#smooth`; the config's walk.turn.smoothNote), and of the first view's box, which sets it. */
export const SMOOTH_TURNING_WORDS = 'Smooth turning';

/** What a browser that runs no script is told (index.html, noscript). It begins with the config's `name`. */
export const NOSCRIPT_WORDS = 'Swamp Temple Expedition needs JavaScript and WebGL2.';

/**
 * What the page says where its start has failed. At an address of the review menu it stands in the notice before
 * the fault's own message (src/main.ts); where the first view stands it is the one sentence, alone (kit/02-SUBJECT.md,
 * The page: "No WebGL, or a failed start: the still and one sentence"). It begins with the config's `name`.
 */
export const CANNOT_START_WORDS = 'Swamp Temple Expedition cannot start.';

/**
 * What the page says where a press that enters a headset was refused by the browser (src/capture/refused-press.ts):
 * it stands in the notice before the fault's own message, as CANNOT_START_WORDS does, and goes at the next press
 * (the lead's word SP-3 of Dec 14, 2026, point 3). It begins with the config's `name`.
 */
export const COULD_NOT_ENTER_WORDS = 'Swamp Temple Expedition could not enter the headset.';

/**
 * The fault's message where a press asked a session and the page had no door to one (src/main.ts): it follows
 * COULD_NOT_ENTER_WORDS in the notice. The door stands as soon as the world is ready, and Begin cannot be pressed
 * before that, so no visitor is expected to meet it.
 */
export const NO_DOOR_WORDS = 'The page has no door to a session.';
