// Fourth reading: the whole take tick by tick, with a sum of the whole state and of the inputs of every tick, the walker's poses and the slots the shots' rows read. Writes nothing itself.
import { createHash } from 'node:crypto';
import { names, worldOf } from '../../src/perform/perform-node.ts';
import { perform } from '../../src/perform/take.ts';
import type { TickInputs, WorldState } from '../../src/walk/contract.ts';

export function playProof(root: string, line: (text: string) => void) {
  const world = worldOf(root);
  const known = names(root);
  const sum = (v: unknown): string => createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 24);
  let size = 0;
  const see = (_was: WorldState, inputs: TickInputs, state: WorldState): void => {
    const w = state.walker;
    const text = JSON.stringify(state);
    if (state.tick === 1 || state.tick === 20000) size = text.length;
    const s = state.slots as Record<string, unknown>;
    line(JSON.stringify({ t: state.tick, sh: createHash('sha256').update(text).digest('hex').slice(0, 24), ih: sum(inputs), at: w.table.at, yaw: w.rig.yawDeg, feet: w.feet, hq: w.head.q, hp: w.head.p, hm: w.hands.main.p, ho: w.hands.other.p, iq: inputs.head.q, ihm: inputs.hands.main.p, iho: inputs.hands.other.p, turn: inputs.turnDeg, mv: [inputs.move.forward, inputs.move.right], al: s.alligator, lg: s.logrun, bt: s.landing, hd: (s.hands as { light?: unknown } | null)?.light ?? null }));
  };
  const run = perform(world, known.wholeTake, world.sources.config.seed, see);
  return { events: run.played.events, ticks: run.played.ticks, told: run.told, lines: run.lines, size, setBacks: run.performer.setBacks, report: run.report };
}
