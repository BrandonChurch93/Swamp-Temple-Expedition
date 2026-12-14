// Which side the walker's main hand is on. `hands.note` of the config leaves the pick to the builder, once,
// for the whole film. The pick is made and logged (the lead's ruling of Dec 14, 2026): the main hand is the right
// hand, here and nowhere else. A switch for a left-handed walker is not built.
export type Side = 'left' | 'right';
export const MAIN_HAND_SIDE: Side = 'right';
export const OTHER_HAND_SIDE: Side = MAIN_HAND_SIDE === 'right' ? 'left' : 'right';
