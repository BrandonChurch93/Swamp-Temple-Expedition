// The short take of Phase 3's motion clip (kit/08-BUILD-ORDER.md, Phase 3: "the human-motion clip inside the look
// sample: walking, looking and picking something up. Here a loose stone is picked up from the deck and thrown into
// the water"; addendum 008, rule 15): on the boardwalk the performer walks to the loose stone that lies on the deck
// beside his way, frees his main hand, bends and picks the stone up, rises, turns to the open water, tosses the
// stone in under his hand, watches the ring widen, looks back to his way and takes what he carried again. A take of its own
// (performer.build.stoneTake), from a preset of its own (performer.build.stoneTakePreset); it is no part of the
// whole take's route and reads nothing of it. Every number is the config's (performer.build, the keys that begin
// `stone`, and the performer's own); no id of a stone or a thing is written here: the stone is the first of the
// preset's unit that lies, the thing is what the preset laid in his main hand, the way is the first leg of that
// unit's path in world/layout.json. Every wait ends on what the walk's own state shows, has a longest time, and a
// wait that ends on its longest time stops the take by name (Missed): no take is written of a clip that went wrong.
import type { HandName, Vec3 } from '../walk/contract.ts';
import { slotOf } from '../walk/state.ts';
import { HANDS, buildOf as handsBuild } from '../hands/numbers.ts';
import type { HandsSlot } from '../hands/slot.ts';
import type { Stone, StoneRing } from '../hands/stones.ts';
import { wrap } from './motion.ts';
import { apart, type Performer } from './performer.ts';
import { gripOf, Missed } from './route.ts';

/** What the stone take did, by the tick each step was done at: for its report and its tests. */
export interface StoneTold {
  /** The stone's id in the hands' state, and the unit it lay in. */
  stone: string; unit: string;
  /** The hand that took and tossed it, and the thing that hand carried before and after (null: it carried none). */
  hand: HandName; carried: string | null;
  /** Where the stone lay, where his feet stood beside it, and the point on the water his eyes went to before the toss. */
  lay: Vec3; stood: Vec3; lookedTo: Vec3;
  /** How much lower than his head tilts his look was asked for the glance at the stone, in degrees (the performer's own lowerLookDeg, taken back when his eyes left the stone). */
  lowerLookDeg: number;
  /** The ticks: his eyes on the stone, his feet still beside it, the hand free, the hand closed on the stone, the hand opened in the swing, the stone in the water, the ring watched to the end and his eyes setting off back to the way, the carried thing in the hand again (null: none), the end. */
  ticks: { eyes: number; stood: number; freed: number; closed: number; opened: number; landed: number; watched: number; carriedAgain: number | null; end: number };
}

const RAD = Math.PI / 180;
/** The level direction of a heading, as the rig's yaw counts it, and the one to its right. */
const aheadOf = (yawDeg: number): [number, number] => [-Math.sin(yawDeg * RAD), -Math.cos(yawDeg * RAD)];
const rightOf = (yawDeg: number): [number, number] => [Math.cos(yawDeg * RAD), -Math.sin(yawDeg * RAD)];

/** The clip. Throws `Missed`, by name, where the state does not come to what a step waits for. */
export function stoneClip(p: Performer, preset: string): StoneTold {
  const n = p.n;
  const world = p.world;
  const walk = world.sources.config.walk;
  const hand: HandName = 'main';
  /** 1 where the main hand is his right, -1 where it is his left. */
  const side = p.leftHand === 'other' ? 1 : -1;
  const missed = (what: string): never => { throw new Missed(`The performer: the stone take: ${what} (tick ${p.state.tick}).`); };
  const slot = (): HandsSlot => slotOf<HandsSlot>(p.state, HANDS);
  const most = n.stoneWaitMostSeconds;
  /** A wait that ends on what the state shows; over its longest time it stops the take. */
  const until = (done: () => boolean, what: string, seconds: number = most): void => { if (!p.until(done, seconds)) missed(`${what} within ${seconds} s`); };
  /** A time between a shortest and a longest, drawn from the take's seed. */
  const drawn = (pair: readonly [number, number], stream: string): number => pair[0] + (pair[1] - pair[0]) * p.stream(stream).next();

  // The stone, the way and the thing in his hand, from the state, the layout and the config.
  const first = slot().stones?.stones.find((s) => s.unit === preset && s.is === 'lies' && s.at !== null);
  if (first === undefined || first.at === null) return missed(`no stone lies in the unit \`${preset}\``);
  const id = first.id;
  const lay: Vec3 = [first.at[0], first.at[1], first.at[2]];
  const stone = (): Stone => slot().stones?.stones.find((s) => s.id === id) ?? missed(`the stone \`${id}\` has left the state`);
  const path = world.sources.layout.areas.find((a) => a.unit === preset && a.path.length > 1)?.path;
  if (path === undefined) return missed(`the unit \`${preset}\` has no path of two points in world/layout.json`);
  const [from, to] = [path[0].p, path[1].p];
  const leg: [number, number] = [to[0] - from[0], to[2] - from[2]];
  const legM = Math.hypot(leg[0], leg[1]);
  if (!(legM > 0)) return missed(`the first leg of the path of \`${preset}\` has no length`);
  const carried = slot().hands[hand].holds;

  /** His body's turn at rest: no faster than stoneTurnStillDegPerSecond for stoneTurnStillSeconds, counted from the call. */
  const turnAtRest = (): (() => boolean) => {
    const need = Math.max(1, Math.round(n.stoneTurnStillSeconds / p.dt));
    let was = p.state.walker.rig.yawDeg;
    let tick = p.state.tick;
    let still = 0;
    return () => {
      if (p.state.tick !== tick) {
        const now = p.state.walker.rig.yawDeg;
        still = Math.abs(wrap(now - was)) / ((p.state.tick - tick) * p.dt) <= n.stoneTurnStillDegPerSecond ? still + 1 : 0;
        was = now;
        tick = p.state.tick;
      }
      return still >= need;
    };
  };
  /** The hand to a place, and there once it is within `withinM` of it and slower than stoneToolSlowMps. `slow`: the reach's time beside a free reach's, where it is not a free reach. */
  const handTo = (at: () => Vec3, withinM: number, what: string, slow?: number): void => {
    p.reach(hand, at, slow === undefined ? {} : { slow });
    until(() => !p.handBusy(hand) && apart(p.handAt(hand), at()) <= withinM && p.handSpeed(hand) < n.stoneToolSlowMps, `the ${hand} hand did not come within ${withinM} m of ${what}`);
  };

  // 1. A breath where he stands, the way ahead in his eyes. His main hand closes on what the preset laid in it (the
  // hands' rule: a hand that closes on what it holds has gripped it, and lets it go from then on as any hand does).
  p.wait(n.stoneBreathSeconds);
  if (carried !== null) p.grip(hand, true);
  p.wait(n.stoneSetOffSeconds);

  // 2. He walks the way of the deck to the place level with the stone, which lies beside the way. The eyes lead:
  // they go to the stone once it is near, and the feet come after; then his body comes round after his head.
  const along = Math.min(legM, Math.max(0, ((lay[0] - from[0]) * leg[0] + (lay[2] - from[2]) * leg[1]) / legM));
  const stand: [number, number] = [from[0] + (leg[0] / legM) * along, from[2] + (leg[1] / legM) * along];
  p.walk([stand], { onLine: true });
  until(() => p.flatTo(lay) <= n.stoneEyesLeadM || !p.walking, 'he did not come near the stone', n.stoneWalkMostSeconds);
  const eyes = p.state.tick;
  p.gaze = lay;
  // The glance at the stone (the lead's ruling of Dec 16, 2026, 12:50 PM MT). From where he will stand the stone lies
  // steeper under his eyes than his head tilts (performer.build.headMaxPitchDeg): with his head at the most it tilts
  // the stone lay under the lower edge of his frame on his way to it and while he stood over it (MEASURED by the
  // frame's own axes: 31 degrees under the middle of a frame that is 21.5 degrees high from its middle). For the glance
  // alone his look is asked lower through the performer's own lowerLookDeg, as ./whole.ts asks it over the thing he
  // reads; the config's key holds for every other look and is not changed. How much is no number of this file's: it
  // is what the place and the frame give, enough that from where he will stand the stone's middle lies one stone and a
  // half (hands.build.stones.acrossM: the whole stone, and a stone's width clear under it) inside the lower edge of a
  // frame formats.captureFovDegrees wide in the shape of formats.preview. It is taken back when his eyes leave the stone.
  const lookWas = p.lowerLookDeg;
  const formats = (world.sources.config as unknown as { formats: { captureFovDegrees: number; preview: { width: number; height: number } } }).formats;
  const halfHighDeg = Math.atan(Math.tan((formats.captureFovDegrees / 2) * RAD) / (formats.preview.width / formats.preview.height)) / RAD;
  const drop = p.feet[1] + walk.eyeHeightM - p.duckM - lay[1];
  const beside = Math.hypot(lay[0] - stand[0], lay[2] - stand[1]);
  const clearDeg = Math.atan2(1.5 * handsBuild(world).stones.acrossM, Math.hypot(drop, beside)) / RAD;
  const lowerLookDeg = Math.max(0, Math.atan2(drop, beside) / RAD + clearDeg - halfHighDeg - n.headMaxPitchDeg);
  p.lowerLookDeg = Math.max(lookWas, lowerLookDeg);
  until(() => !p.walking, 'he did not come to the place level with the stone', n.stoneWalkMostSeconds);
  until(() => p.feetStill, 'his feet did not come to rest beside the stone');
  const stoodTick = p.state.tick;
  const stood: Vec3 = [p.feet[0], p.feet[1], p.feet[2]];
  until(turnAtRest(), 'his body\'s turn to the stone did not come to rest');

  // 3. He frees his main hand: what it carries goes where it rides, as the route's own stowing does it (the hand
  // opens within hands.build.stowReachM of the place, by the share gripWithin01).
  if (carried !== null) {
    const ride = (): Vec3 => slot().rides[carried] ?? missed(`\`${carried}\` has no place where it rides`);
    handTo(ride, handsBuild(world).stowReachM * n.gripWithin01, `where \`${carried}\` rides`, n.stoneStowSlowTimes);
    p.grip(hand, false);
    p.wait(drawn(n.stoneStowSeconds, 'stow'));
    if (slot().hands[hand].holds !== null) missed(`the ${hand} hand opened where \`${carried}\` rides and still holds \`${String(slot().hands[hand].holds)}\``);
  }
  const freed = p.state.tick;

  // 4. He bends and reaches: the hand sets off from his side down to the stone, no further than his arm, and his
  // head comes down after it. The aim lies on the line from his shoulder (as he will stand bent) to a point over the
  // stone's middle, an arm's length less a little from the shoulder, and never past that point.
  const [rx, rz] = rightOf(p.state.walker.rig.yawDeg);
  const engine = world.sources.config.engine as unknown as { desktopHandDownM: number };
  const shoulder: Vec3 = [p.feet[0] + (rx * side * walk.bodyWidthM) / 2, p.feet[1] + walk.eyeHeightM - n.duckM - engine.desktopHandDownM, p.feet[2] + (rz * side * walk.bodyWidthM) / 2];
  const over: Vec3 = [lay[0], lay[1] + n.stoneReachOverM, lay[2]];
  const share = Math.min(1, (n.armReachM - n.stoneArmShortM) / apart(shoulder, over));
  const aim: Vec3 = [shoulder[0] + (over[0] - shoulder[0]) * share, shoulder[1] + (over[1] - shoulder[1]) * share, shoulder[2] + (over[2] - shoulder[2]) * share];
  p.reach(hand, aim, { slow: n.stoneReachSlowTimes });
  p.wait(n.stoneHandLeadsSeconds);
  const upright = p.duckM;
  p.duckM = n.duckM;
  until(() => !p.handBusy(hand) && apart(p.handAt(hand), aim) <= n.stoneHandNearM && p.handSpeed(hand) < n.stoneHandSlowMps, `the ${hand} hand did not come to the stone`);
  p.grip(hand, true);
  const closed = p.state.tick;
  p.wait(drawn(n.stoneTakeSeconds, 'take'));
  if (stone().is !== 'held' || stone().hand !== hand) missed(`the ${hand} hand closed on the stone \`${id}\` and does not hold it: the stone ${stone().is}`);
  // The lift, slow: weight shows when lifting. Then a breath.
  p.reach(hand, [aim[0], aim[1] + n.liftM, aim[2]], { slow: n.stoneLiftSlowTimes });
  if (!p.settled(hand)) missed(`the ${hand} hand did not settle at the top of the lift`);
  p.wait(n.stoneLiftedSeconds);

  // 5. He rises and turns to the open water, the eyes first; the stone is carried at his side.
  const [fx, fz] = aheadOf(n.stoneTossYawDeg);
  const [sx, sz] = rightOf(n.stoneTossYawDeg);
  const far: [number, number] = [p.feet[0] + fx * n.stoneLookFarM, p.feet[2] + fz * n.stoneLookFarM];
  const waterY = p.openWaterAt(far[0], far[1]);
  if (waterY === null) return missed(`no open water lies ${n.stoneLookFarM} m out along ${n.stoneTossYawDeg} degrees, where he would toss the stone`);
  const lookedTo: Vec3 = [far[0], waterY, far[1]];
  p.gaze = lookedTo;
  p.lowerLookDeg = lookWas;
  p.duckM = upright;
  p.reach(hand, null, { slow: n.stoneRestSlowTimes });
  const eyeY = p.feet[1] + walk.eyeHeightM - upright;
  until(() => Math.abs(p.state.walker.head.p[1] - eyeY) < n.stoneHeadRisenM && !p.handBusy(hand), 'he did not rise with the stone');
  until(turnAtRest(), 'his body\'s turn to the water did not come to rest');
  p.wait(n.stoneFacedSeconds);

  // 6. The toss, under the hand: a short draw back, a swing forward and up, and the hand opens as it is fastest.
  // The stone leaves with the hand's own speed (the hands' rule); his eyes follow it, and then rest on its ring.
  const rise = n.stoneSwingRiseDeg * RAD;
  const line: Vec3 = [fx * Math.cos(rise), Math.sin(rise), fz * Math.cos(rise)];
  const [midSide, midDown, midAhead] = n.stoneSwingMidM;
  const mid: Vec3 = [p.feet[0] + sx * side * midSide + fx * midAhead, p.feet[1] + walk.eyeHeightM - midDown, p.feet[2] + sz * side * midSide + fz * midAhead];
  const back: Vec3 = [mid[0] - line[0] * n.stoneDrawBackM, mid[1] - line[1] * n.stoneDrawBackM, mid[2] - line[2] * n.stoneDrawBackM];
  const fore: Vec3 = [back[0] + line[0] * n.stoneSwingM, back[1] + line[1] * n.stoneSwingM, back[2] + line[2] * n.stoneSwingM];
  p.reach(hand, back, { slow: n.stoneDrawBackSlowTimes });
  if (!p.settled(hand)) missed(`the ${hand} hand did not settle at the back of the swing`);
  p.wait(n.stoneBackSeconds);
  p.reach(hand, fore, { seconds: n.stoneSwingSeconds, settleSeconds: n.swingSettleSeconds, bow: [n.stoneSwingBowM[0], n.stoneSwingBowM[1], n.stoneSwingBowM[2]] });
  let fastest = 0;
  until(() => {
    const v = p.handSpeed(hand);
    if (v > fastest) { fastest = v; return false; }
    return fastest > n.stoneLetGoOverMps;
  }, `the swing did not pass ${n.stoneLetGoOverMps} m/s and slow again`);
  p.grip(hand, false);
  const opened = p.state.tick;
  p.gaze = (): Vec3 => stone().at ?? lookedTo;
  until(() => stone().is !== 'held', 'the stone did not leave the open hand');
  until(() => stone().is !== 'flies', 'the stone did not come down');
  if (stone().is !== 'gone') missed(`the stone did not go into the water: it ${stone().is}`);
  const landed = p.state.tick;
  const rings: StoneRing[] = slot().stones?.rings ?? [];
  const ring = rings[rings.length - 1];
  if (ring === undefined) return missed('the stone went in and left no ring');
  p.gaze = [ring.at[0], ring.at[1], ring.at[2]];
  if (!p.settled(hand)) missed(`the ${hand} hand did not settle after the toss`);
  p.reach(hand, null, { slow: n.stoneRestSlowTimes });
  // He watches the ring widen.
  p.wait(n.stoneWatchSeconds);

  // 7. His eyes come back to the way; the hand takes what it carried again, as the route's own taking does it (the
  // hand closes within hands.build.reachM of the thing's grip, by the share gripWithin01). The way is the leg of the
  // layout he walked: once the ring is watched to the end his look is led round from the ring to that leg's heading
  // and to where his eyes rest on the way as he walks (performer.build.walkLookDownDeg), by a point that eases off,
  // goes round and eases in (the lead's ruling of Dec 16, 2026, 12:47 PM MT: with no look asked the performer kept
  // his aim, and his head stayed on the ring to the last tick). At its fastest the point goes round no faster than
  // his body turns at the most (performer.build.bodyTurnMaxDegPerSecond; an eased sweep is at its fastest one and a
  // half times its mean), so his head never whips round, and the take does not end before he is back.
  const watched = p.state.tick;
  const eye: Vec3 = [p.state.walker.head.p[0], p.state.walker.head.p[1], p.state.walker.head.p[2]];
  const toRing: Vec3 = [ring.at[0] - eye[0], ring.at[1] - eye[1], ring.at[2] - eye[2]];
  const yawWas = Math.atan2(-toRing[0], -toRing[2]) / RAD;
  const pitchWas = Math.atan2(toRing[1], Math.hypot(toRing[0], toRing[2])) / RAD;
  const yawBy = wrap(Math.atan2(-leg[0], -leg[1]) / RAD - yawWas);
  const pitchBy = -n.walkLookDownDeg - pitchWas;
  const sweepSeconds = (1.5 * Math.hypot(yawBy, pitchBy)) / n.bodyTurnMaxDegPerSecond;
  const swept = (): number => (sweepSeconds > 0 ? Math.min(1, ((p.state.tick - watched) * p.dt) / sweepSeconds) : 1);
  p.gaze = (): Vec3 => {
    const u = swept();
    const eased = u * u * (3 - 2 * u);
    const [ax, az] = aheadOf(yawWas + yawBy * eased);
    const pitch = (pitchWas + pitchBy * eased) * RAD;
    return [eye[0] + ax * Math.cos(pitch) * legM, eye[1] + Math.sin(pitch) * legM, eye[2] + az * Math.cos(pitch) * legM];
  };
  p.wait(n.stoneEyesFreeSeconds);
  let carriedAgain: number | null = null;
  if (carried !== null) {
    handTo(() => gripOf(p, carried), handsBuild(world).reachM * n.gripWithin01, `the grip of \`${carried}\``);
    p.grip(hand, true);
    p.wait(drawn(n.stoneHoldSeconds, 'hold'));
    if (slot().hands[hand].holds !== carried) missed(`the ${hand} hand closed on \`${carried}\` and does not hold it`);
    carriedAgain = p.state.tick;
    p.reach(hand, null, { slow: n.stoneHoldSlowTimes });
    if (!p.settled(hand)) missed(`the ${hand} hand did not settle with \`${carried}\``);
  }
  until(() => swept() >= 1, 'his eyes did not come back to the way');
  until(turnAtRest(), 'his body\'s turn back to the way did not come to rest');
  p.wait(n.stoneEndSeconds);
  return { stone: id, unit: preset, hand, carried, lay, stood, lookedTo, lowerLookDeg, ticks: { eyes, stood: stoodTick, freed, closed, opened, landed, watched, carriedAgain, end: p.state.tick } };
}
