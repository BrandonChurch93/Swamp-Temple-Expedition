// The holding of the mouse by the page (kit/05-ARCHITECTURE.md, Modes; kit/02-SUBJECT.md, Moving and hands):
// a click on the picture asks the browser to give the mouse over, so that it turns the view without leaving
// the picture, and Esc gives it back. This is the one file that names the browser's interface for it. The
// build for the working address takes ./mouse-free.ts in its place (vite.config.ts, WORKING_MODE; the lead's
// note n2420 of 7:06 AM MT, Dec 4, 2026): the hosting's frame gives the mouse over to no page.

/** How the page holds the mouse: the browser's own holding here, none in ./mouse-free.ts. */
export interface MouseHold {
  /** Whether this build asks the browser for the mouse at all. */
  readonly holds: boolean;
  /** What the list of the keys says of it, after the mouse's own words. */
  readonly words: string;
  /** Whether the page holds the mouse now. */
  isHeld(canvas: HTMLCanvasElement): boolean;
  /** Asks for the mouse; `refused` is called where the browser will not give it. */
  ask(canvas: HTMLCanvasElement, refused: () => void): void;
  /** Hears the browser say that it will not give the mouse. Returns the unhearing. */
  onRefused(doc: Document, refused: () => void): () => void;
}

export const mouseHold: MouseHold = {
  holds: true,
  words: 'Click the picture first, so that the mouse is held by the page; Esc gives it back',
  isHeld: (canvas) => canvas.ownerDocument.pointerLockElement === canvas,
  ask(canvas, refused) {
    // A missing method or a synchronous exception means the browser cannot take the mouse.
    // A successful call can return nothing: older browsers report the outcome by event.
    let asked: Promise<void> | void;
    try {
      asked = canvas.requestPointerLock();
    } catch {
      refused();
      return;
    }
    if (asked !== undefined) void Promise.resolve(asked).catch(refused);
  },
  onRefused(doc, refused) {
    doc.addEventListener('pointerlockerror', refused);
    return () => doc.removeEventListener('pointerlockerror', refused);
  },
};
