// The one place where the creatures read the walker's hands (the lead's ruling of Dec 3, 2026, 2:43 AM MT, point 3).
// Until src/hands/ hands over the shapes of the two hands, of the machete's swing and of the lantern held up, a
// creature reads where the hands are and what they hold from the tick, through this function and nowhere else:
// the change to the hands' exports is made here.
import type { HandName, TickContext, Vec3 } from '../walk/contract.ts';

/**
 * Where the hand is that holds one of these tools, or null where none of them is in a hand. A tool is in a hand
 * where the table says so; which hand that is, is the config's (`hands.items.<tool>.hand`).
 */
export function handWith(ctx: Pick<TickContext, 'world' | 'walker' | 'table'>, tools: readonly string[]): Vec3 | null {
  const held = ctx.table().tools;
  for (const tool of tools) {
    if (held[tool] !== 'hand') continue;
    const hand = ctx.world.sources.config.hands.items[tool]?.hand;
    if (hand !== 'main' && hand !== 'other') continue;
    const p = ctx.walker.hands[hand as HandName].p;
    return [p[0], p[1], p[2]];
  }
  return null;
}
