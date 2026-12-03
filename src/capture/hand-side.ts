// Which side the walker's main hand is on. `hands.note` of the config leaves the pick to the builder, once,
// for the whole film, logged in kit/PROGRESS.md. That pick is not logged yet: until it is, the engine's devices
// take the right, here and nowhere else, and the report of the engine names it as an open point.
export type Side = 'left' | 'right';
export const MAIN_HAND_SIDE: Side = 'right';
export const OTHER_HAND_SIDE: Side = MAIN_HAND_SIDE === 'right' ? 'left' : 'right';
