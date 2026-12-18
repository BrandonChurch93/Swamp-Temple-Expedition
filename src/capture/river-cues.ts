// The table records the act. Only the visitor gets the corresponding water
// contacts and departures, at the actual points of this tick's samples.
import { areaOf, shapeOf, solidOf } from '../scenes/area.ts';
import { system as landing, type LandingSlot } from '../scenes/landing/system.ts';
import { brushAt, system as crossing, type CrossingSlot } from '../scenes/crossing/system.ts';
import { snakeAt, system as causeway, type CausewaySlot } from '../scenes/causeway/system.ts';
import { ringsOf, system as flooded, type FloodedSlot } from '../scenes/flooded/system.ts';
import type { TickEvent, Vec3, World, WorldState } from '../walk/contract.ts';
import { topOf } from '../walk/geometry.ts';
import { shoalAt } from '../walk/shoal.ts';
import { slideTicks } from '../walk/slide.ts';

type Projection = (state: WorldState, raw: readonly unknown[]) => readonly unknown[];
const names = {
  L03: 'frogs/-1', C06: 'things under the water/-1',
  C07: 'snake/-1', C08: 'snake/-1', C09: 'small fish/-1',
};
type Id = keyof typeof names;

/** The walk keeps M15 on its pull row. Only the visitor hears it at the physical return. */
function ringCues(world: World, state: WorldState, events: readonly unknown[], reset: boolean): readonly unknown[] {
  const slot = state.slots.flooded as FloodedSlot | undefined;
  const { tick, walker } = state;
  if (!slot || tick <= 0) return events;
  if (!reset && (!slot.returns && slot.pullSources?.main?.tick !== tick && slot.pullSources?.other?.tick !== tick)) return events;
  if (!reset && (slot.at !== walker.table.at || !slot.at.startsWith('flooded.'))) return events;
  const rows = world.table.areas.find(a => a.area === areaOf(world.sources, 'flooded').id)!.acts;
  const rings = ringsOf(world.sources, world.table);
  const ringOf = (from: string) => {
    const row = rows.find(r => r.id === from && r.cues?.includes('M15'));
    return row && rings.find(r => r.verb === row.verb && r.thing === row.thing)?.part;
  };
  const hide = new Set<string>();
  for (const hand of ['main', 'other'] as const) {
    const source = slot.pullSources?.[hand];
    if (source?.tick === tick && walker.grip[hand] && slot.pulls?.[hand] && ringOf(source.from)?.part === slot.pulls[hand]) hide.add(source.from);
  }
  // putBack has already cleared ownership. Only an actual table act can vouch for a pull on that tick.
  if (reset) for (const value of events) {
    const e = value as TickEvent | undefined;
    if (e?.kind === 'table' && e.act && ringOf(e.act)) hide.add(e.act);
  }
  let out: unknown[] | undefined;
  if (hide.size) {
    for (const [i, value] of events.entries()) {
      const e = value as TickEvent | undefined;
      if (e?.kind === 'cue' && e.cue === 'M15' && hide.delete(e.from)) out ??= events.slice(0, i);
      else out?.push(value);
    }
  }
  if (!reset && slot.returns) for (const mark of slot.returns) {
    if (mark.tick !== tick || walker.grip[mark.hand] || slot.pulls?.main === mark.part || slot.pulls?.other === mark.part) continue;
    const part = ringOf(mark.from);
    if (!part || part.part !== mark.part) continue;
    const p = part.solid.centre.map((x, i) => x + part.solid.travel![i]) as Vec3;
    const event: TickEvent = { kind: 'cue', cue: 'M15', from: mark.from, p };
    (out ??= [...events]).push(event);
  }
  return out ?? events;
}

export function riverCues(world: World, bats?: Projection): Projection | undefined {
  const { systems, sources } = world;
  const dock = systems.includes(landing), wade = systems.includes(crossing);
  const snake = systems.includes(causeway), fish = systems.includes(flooded);
  if (!dock && !wade && !snake && !fish) return bats;
  const installed = { L03: dock, C06: wade, C07: snake, C08: snake, C09: fish };
  function native(value: unknown) {
    const e = value as TickEvent | undefined;
    if (e?.kind !== 'cue' || !Object.hasOwn(installed, e.cue)) return false;
    const id = e.cue as Id;
    return installed[id] && e.from === names[id];
  }

  return (state, raw) => {
    const events = bats ? bats(state, raw) : raw;
    const first = events.findIndex(native);
    let out = first < 0 ? undefined : events.filter(e => !native(e));
    let index = first < 0 ? events.length : first;
    function emit(cue: Id, p: Vec3) {
      const event: TickEvent = { kind: 'cue', cue, from: names[cue], p: [...p] };
      (out ??= [...events]).splice(index++, 0, event);
    }
    const { tick, walker, slots } = state;
    const at = walker.table.at;
    if (tick <= 0) return out ?? events;
    if (raw.some(e => (e as TickEvent | null)?.kind === 'setBack')) return fish ? ringCues(world, state, out ?? events, true) : out ?? events;
    if (dock && at === 'landing.dock') {
      const slot = slots.landing as LandingSlot | undefined;
      const frogs = slot?.frogs;
      if (slot?.at === at && frogs && frogs.age > 0 && frogs.age < tick) {
        // Each foot exists for exactly one tick on the surface; then it is null.
        const water = areaOf(sources, 'landing').solids.find(s => s.kind === 'water');
        if (water) {
          const surface = topOf(shapeOf(water));
          for (const foot of frogs.feet) if (foot && foot[1] === surface) emit('L03', foot);
        }
      }
    } else if (wade && at === 'crossing.water') {
      const slot = slots.crossing as CrossingSlot | undefined;
      const pass = slot?.active;
      if (pass?.born === tick && walker.depthM > 0 && walker.waterYM === pass.surface) {
        const sample = brushAt(slot ?? null, tick, world);
        if (sample) emit('C06', sample.shadow);
      }
    } else if (snake && (at === 'causeway.vines' || at === 'causeway.open')) {
      const born = (slots.causeway as CausewaySlot | undefined)?.snakeBorn;
      if (born !== undefined && born > 0 && tick >= born && tick - born <= slideTicks(sources.config)) {
        const nose = snakeAt(sources, tick - born)?.[0];
        if (nose && tick === born) emit('C07', nose);
        else if (nose && nose[1] === topOf(shapeOf(solidOf(areaOf(sources, 'causeway'), 'Swamp water, causeway left')))) {
          emit('C08', nose);
        }
      }
    } else if (fish && walker.headUnder && at.startsWith('flooded.')) {
      const slot = slots.flooded as FloodedSlot | undefined;
      if (slot?.at === at && slot.shoal?.startTick === tick) {
        const school = shoalAt(world, state.seed, tick, slot.shoal);
        const centre: Vec3 = [0, 0, 0];
        for (const { p } of school) for (let i = 0; i < 3; i++) centre[i] += p[i];
        if (school.length) {
          for (let i = 0; i < 3; i++) centre[i] /= school.length;
          emit('C09', centre);
        }
      }
    }
    return fish ? ringCues(world, state, out ?? events, false) : out ?? events;
  };
}
