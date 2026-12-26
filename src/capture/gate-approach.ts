// Fresh desktop samples only. Leave the release and the turn entirely to the gate.
import { buildOf, HANDS } from '../hands/numbers.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { thingOf } from '../scenes/area.ts';
import { cutRow } from '../scenes/cut.ts';
import { discRows, discSize, doorOffset, rollTicks, UNIT, type GateSlot } from '../scenes/gate/system.ts';
import type { TickInputs, World, WorldState } from '../walk/contract.ts';
import { moveBasis, turned } from '../walk/geometry.ts';
import { speedInWaterMps } from '../walk/timing.ts';

export function gateApproach(world: World, state: WorldState, input: TickInputs): TickInputs {
  const { walker, slots } = state;
  const gate = slots[UNIT] as GateSlot | undefined;
  const { forward, right, run } = input.move;
  const length = Math.hypot(forward, right);
  if (!gate || gate.closing !== 'no' || !length ||
      walker.flashTicks > 0 || walker.stands !== undefined) return input;
  const home = gate.disc === 'home';
  if (home && gate.rolledTicks >= rollTicks(world)) return input;

  const { fit, turn } = discRows(world);
  const { at, tools } = walker.table;
  const intact = gate.disc === 'none' && !gate.vines.cut && at === cutRow(world, UNIT).row.from;
  if (gate.disc === 'none') {
    // Read possession BEFORE this sample opens a grip.
    const prior = slots[HANDS] as HandsSlot | undefined;
    const id = fit.thing;
    if ((!intact && at !== fit.from) || !id || tools[id] !== 'hand' ||
        prior?.hands.main.holds !== id || prior.hands.other.holds !== id) return input;
  } else if (!home && (gate.disc !== 'fitted' || at !== turn.from)) return input;

  // Match stepState: this tick's heading, unit-length cap and depth at the old feet.
  const yaw = walker.rig.yawDeg + input.turnDeg;
  const { forward: [fx, fz], right: [rx, rz] } = moveBasis(input.head.q, yaw);
  const scale = Math.max(1, length);
  const z = (fz * forward + rz * right) / scale;
  const x = (fx * forward + rx * right) / scale;
  if (z >= 0 && !home) return input;
  const walk = world.sources.config.walk;
  const step = speedInWaterMps(world, run ? walk.runSpeedMps : walk.walkSpeedMps, walker.depthM) * world.tickSeconds;
  if (step <= 0) return input;

  // Use the body's start-of-tick door position. A turn pivots on the feet.
  const door = thingOf(world.sources, UNIT, 'door');
  if (!door.size || door.turn_y_deg) return input;
  const offset = home ? doorOffset(gate, world) : undefined;
  const cx = door.centre[0] + (offset?.[0] ?? 0);
  const face = door.centre[2] + (offset?.[2] ?? 0) + door.size[2] / 2;
  // Short reaches can still meet the rolling side or rear after the feet pass.
  const pastFace = walker.feet[2] < face;
  if (pastFace && !home) return input;
  const [ox, oz] = turned(walker.feet[0] - walker.rig.p[0], walker.feet[2] - walker.rig.p[2], input.turnDeg);
  const palm = (p: number[]) => {
    const [dx, dz] = turned(p[0], p[2], yaw);
    return { x: walker.feet[0] - ox + dx, z: walker.feet[2] - oz + dz };
  };
  const a = palm(input.hands.main.p), b = palm(input.hands.other.p);

  const n = buildOf(world) as ReturnType<typeof buildOf> & { discCarry?: { tipDeg: number; beforeHandsM: number } };
  const { acrossM, thickM } = discSize(world.sources);
  const hand = Math.hypot(...n.handSizeM) / 2;
  const epsilon = 1e-9;
  let lateral = x;
  if (home && x) {
    // A palm still in front slides along the face as before. Once beside
    // the edge, spend only the sideways room, leaving the stride along it.
    const side = (half: number, front: number, back: number) => {
      for (const p of [a, b]) {
        const toward = (cx - p.x) * Math.sign(x);
        if (toward <= 0 || p.z >= front + hand - epsilon) continue;
        const gap = Math.max(0, toward - half - hand);
        if (gap >= Math.abs(lateral) * step) continue;
        // A diagonal can leave the depth band before crossing the edge.
        const atEdge = p.z + z * gap / Math.abs(x);
        const end = p.z + z * step;
        // If crossing behind the stone, leave x free and check the rear instead.
        if (atEdge <= back - hand + epsilon ||
            Math.min(atEdge, end) >= front + hand - epsilon) continue;
        lateral = Math.sign(x) * gap / step;
      }
    };
    side(door.size[0] / 2, face, face - door.size[2]);
    side(acrossM / 2, face + thickM / 2, face - thickM / 2);
  }
  a.x += lateral * step;
  b.x += lateral * step;
  const clearance = (centre: number, half: number, front: number, back = -Infinity) => {
    const room = (px: number, pz: number, radius: number) => {
      if (home && z > 0) {
        // Only re-entry from behind. Retreat from the face or from an
        // already overlapping pose must never push the walker back.
        const gap = back - radius - pz;
        if (gap < -epsilon || gap >= z * step) return Infinity;
        // px already includes the slide. A diagonal may clear the side
        // before reaching the rear plane, but not necessarily by then.
        const atRear = px - lateral * (step - Math.max(0, gap) / z);
        const span = half + radius - epsilon;
        if (Math.max(atRear, px) <= centre - span || Math.min(atRear, px) >= centre + span) return Infinity;
        return gap;
      }
      if (pastFace) return Infinity; // Never catch forward escape on the front.
      const distance = Math.abs(px - centre);
      if (home && (distance >= half + radius - epsilon || pz <= back - radius + epsilon)) return Infinity;
      return distance > half + radius ? Infinity : pz - front - radius;
    };
    const palms = Math.min(room(a.x, a.z, hand), room(b.x, b.z, hand));
    if (home) return palms;

    // As in hands/draw.ts: roll rotates the entire tipped offset about the
    // midpoint without changing its length. Keep that same room for re-grip.
    const tip = (n.discCarry?.tipDeg ?? 0) * Math.PI / 180;
    const out = n.discCarry?.beforeHandsM ?? 0;
    const up = (thickM + n.handSizeM[1]) / 2 + Math.sin(tip) * out;
    const reach = n.discCarry ? Math.hypot(Math.cos(tip) * out, up) : 0;
    const disc = reach + Math.hypot(acrossM, thickM) / 2;
    return Math.min(palms, room((a.x + b.x) / 2, (a.z + b.z) / 2, disc));
  };
  let left = clearance(cx, door.size[0] / 2, face, face - door.size[2]);
  // The locked disc now rides on the face, not between the hands.
  if (home) left = Math.min(left, clearance(cx, acrossM / 2, face + thickM / 2, face - thickM / 2));
  if (intact) {
    const vines = thingOf(world.sources, UNIT, 'cut');
    if (vines.size && !vines.turn_y_deg) {
      const front = vines.centre[2] + vines.size[2] / 2;
      if (walker.feet[2] >= front) left = Math.min(left, clearance(vines.centre[0], vines.size[0] / 2, front));
    }
  }
  // A reach or turn can already have spent the clearance. Never push back.
  const limited = Math.abs(z) * step > left ? Math.sign(z) * Math.max(0, left) / step : z;
  if (lateral === x && limited === z) return input;
  return { ...input, move: { forward: fx * lateral + fz * limited, right: rx * lateral + rz * limited, run } };
}
