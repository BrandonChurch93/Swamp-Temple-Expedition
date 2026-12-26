// Fresh desktop samples only. Leave the release and the turn entirely to the gate.
import { buildOf, HANDS } from '../hands/numbers.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { thingOf } from '../scenes/area.ts';
import { cutRow } from '../scenes/cut.ts';
import { discRows, discSize, UNIT, type GateSlot } from '../scenes/gate/system.ts';
import type { TickInputs, World, WorldState } from '../walk/contract.ts';
import { moveBasis, turned } from '../walk/geometry.ts';
import { speedInWaterMps } from '../walk/timing.ts';

export function gateApproach(world: World, state: WorldState, input: TickInputs): TickInputs {
  const { walker, slots } = state;
  const gate = slots[UNIT] as GateSlot | undefined;
  const { forward, right, run } = input.move;
  const length = Math.hypot(forward, right);
  if (!gate || gate.closing !== 'no' || gate.disc === 'home' || !length ||
      walker.flashTicks > 0 || walker.stands !== undefined) return input;

  const { fit, turn } = discRows(world);
  const { at, tools } = walker.table;
  const intact = gate.disc === 'none' && !gate.vines.cut && at === cutRow(world, UNIT).row.from;
  if (gate.disc === 'none') {
    // Read possession BEFORE this sample opens a grip.
    const prior = slots[HANDS] as HandsSlot | undefined;
    const id = fit.thing;
    if ((!intact && at !== fit.from) || !id || tools[id] !== 'hand' ||
        prior?.hands.main.holds !== id || prior.hands.other.holds !== id) return input;
  } else if (gate.disc !== 'fitted' || at !== turn.from) return input;

  // Match stepState: this tick's heading, unit-length cap and depth at the old feet.
  const yaw = walker.rig.yawDeg + input.turnDeg;
  const { forward: [fx, fz], right: [rx, rz] } = moveBasis(input.head.q, yaw);
  const scale = Math.max(1, length);
  const z = (fz * forward + rz * right) / scale;
  if (z >= 0) return input;
  const x = (fx * forward + rx * right) / scale;
  const walk = world.sources.config.walk;
  const step = speedInWaterMps(world, run ? walk.runSpeedMps : walk.walkSpeedMps, walker.depthM) * world.tickSeconds;

  // The shut gate faces +z. A turn pivots on the feet, not on the rig origin.
  const door = thingOf(world.sources, UNIT, 'door');
  if (!door.size || door.turn_y_deg) return input;
  const face = door.centre[2] + door.size[2] / 2;
  if (walker.feet[2] < face) return input;
  const [ox, oz] = turned(walker.feet[0] - walker.rig.p[0], walker.feet[2] - walker.rig.p[2], input.turnDeg);
  const palm = (p: number[]) => {
    const [dx, dz] = turned(p[0], p[2], yaw);
    return { x: walker.feet[0] - ox + dx + x * step, z: walker.feet[2] - oz + dz };
  };
  const a = palm(input.hands.main.p), b = palm(input.hands.other.p);

  // As in hands/draw.ts: roll rotates the entire tipped offset about the
  // midpoint without changing its length. Keep that same room for re-grip.
  const n = buildOf(world) as ReturnType<typeof buildOf> & { discCarry?: { tipDeg: number; beforeHandsM: number } };
  const { acrossM, thickM } = discSize(world.sources);
  const tip = (n.discCarry?.tipDeg ?? 0) * Math.PI / 180;
  const out = n.discCarry?.beforeHandsM ?? 0;
  const up = (thickM + n.handSizeM[1]) / 2 + Math.sin(tip) * out;
  const offset = n.discCarry ? Math.hypot(Math.cos(tip) * out, up) : 0;
  const disc = offset + Math.hypot(acrossM, thickM) / 2;
  const hand = Math.hypot(...n.handSizeM) / 2;
  const clearance = (cx: number, half: number, front: number) => {
    const room = (px: number, pz: number, radius: number) =>
      Math.abs(px - cx) > half + radius ? Infinity : pz - front - radius;
    return Math.min(room(a.x, a.z, hand), room(b.x, b.z, hand),
      room((a.x + b.x) / 2, (a.z + b.z) / 2, disc));
  };
  let left = clearance(door.centre[0], door.size[0] / 2, face);
  if (intact) {
    const vines = thingOf(world.sources, UNIT, 'cut');
    if (vines.size && !vines.turn_y_deg) {
      const front = vines.centre[2] + vines.size[2] / 2;
      if (walker.feet[2] >= front) left = Math.min(left, clearance(vines.centre[0], vines.size[0] / 2, front));
    }
  }
  if (-z * step <= left || step <= 0) return input;

  // A reach or turn can already have spent the clearance. Never push back.
  const limited = -Math.max(0, left) / step;
  return { ...input, move: { forward: fx * x + fz * limited, right: rx * x + rz * limited, run } };
}
