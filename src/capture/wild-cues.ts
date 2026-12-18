import type { batsAt, RootsSlot } from '../scenes/roots/system.ts';
import type { TickEvent, World, WorldState } from '../walk/contract.ts';
import { flightOnset } from '../walk/vault.ts';
import type { WorldRun } from './world.ts';

// The small-life beats of the table have does = -1. An unrelated event, even
// another system's cue, stays where it was. The run keeps its original list.
const from = 'bats/-1';
function native(event: unknown): boolean {
  const e = event as TickEvent | undefined;
  return e?.kind === 'cue' && e.from === from && (e.cue === 'L11' || e.cue === 'L12');
}

/** The real seam supplies the numeric sampler; the page need not load the scene. */
export function wildCues(world: World, sample: typeof batsAt) {
  return (state: WorldState, raw: readonly unknown[]): readonly unknown[] => {
    const slot = state.slots.roots as RootsSlot | undefined;
    if (!slot || !Array.isArray(slot.gone) || typeof slot.at !== 'string') return raw;
    const first = raw.findIndex(native);
    const i = slot.vault && flightOnset(slot.vault, state.tick, world.tickSeconds);
    const bat = i === undefined || raw.some(e => (e as TickEvent | null)?.kind === 'setBack') ? undefined
      : sample(slot, state.tick, world, state.walker.head.p[1]).find(b => b.i === i);
    if (!bat && first < 0) return raw;
    const events = raw.filter(e => !native(e));
    if (bat) {
      const event: TickEvent = { kind: 'cue', cue: i === 0 ? 'L11' : 'L12', from, p: bat.p };
      events.splice(first < 0 ? events.length : first, 0, event);
    }
    return events;
  };
}

/** The visitor clock may hold the same run at one tick. Keep this guard on
 * the delivery side only, not in a replayable state or in the run's record. */
export function visitorTicks(happened: (events: readonly unknown[]) => void) {
  const last = new WeakMap<object, number>();
  return <S, I>(run: WorldRun<S, I> | null): void => {
    if (!run || last.get(run) === run.tick) return;
    last.set(run, run.tick);
    const raw = run.eventsAt(run.tick);
    const events = run.seam.visitorEvents?.(run.state, raw) ?? raw;
    if (events.length) happened(events);
  };
}
