// The spider's system: its part of the one state, stepped once a tick (src/walk/contract.ts).
//
// What starts each action is the table's (src/walk/WALK.md, the hall of roots), never a clock of the spider's own:
//   drops      when both hold (kit/addenda/008, rule 10): the drop is due (the table comes to the state of the
//              cut webs; after a set-back, spiderDropTicks of src/walk/timing.ts after the walker's return), and
//              the walker stands the fight's distance or more from the place it lands on, seen from above. That
//              distance is the layout's own, between its place in the fight and the walker's there (`fightGapM`).
//              Until then it waits up in the webs, in plain sight. The webs strain once, as the drop falls due;
//              the landing's cue goes off as it lands. The distance is asked as the drop starts: a walker who
//              comes back under it while it falls is not stopped and it lands all the same.
//              The wait has an end (the deputy's notes n3787, point 1, and n3808, point 1, of Dec 10, 2026: a
//              person who stands at the cut webs must not wait for ever): when it has lasted a stand-off's length
//              the spider drops all the same, as soon as the walker's feet are clear of where its body comes down
//              (./rig.ts, `clearM`), never onto him. The length is the table's own for the stand-off: the wait the
//              fight already has between a strike and the next rear, and no new number. This reads against
//              kit/addenda/008, rule 10 ("There is no time-out, and that is meant"; "The 2.5 m governs"): named
//              here, the deputy's notes are the later word, and the lead audits.
//   comes      it has landed: it follows the walker up the hall, keeps the fight's distance from him, and never
//              goes past its place in the fight (world/layout.json).
//   rears      the table stands in the state of the rear and the spider has come as far as it may: to its place,
//              or to the fight's distance from a walker who stands short of his own. The walk brings the table
//              there as the walker backs into his place of the fight. Where he backs no farther (he stands, or
//              comes on) while the table still stands at the cut webs, the spider that has come as far as it may
//              reports that going itself (./rig.ts, `meets`), wherever he stands in the hall, and rears (the
//              deputy's note n3808, point 2). A walker who is still backing up the hall is followed, as before.
//   strikes    the table's step back (the strike goes past); or the rear has run its length and the walker has
//              not stepped back (the strike gets a walker who is in its reach: the set-back).
//              The mercy (the lead's word in the deputy's note n3896 of Dec 10, 2026, 9:13 PM MT; a stand-in): the
//              slot counts the spider's set-backs of this walker in one visit, and after
//              `creatures.spider.build.mercySetBacks` of them it gives way: it comes to its place and waits there,
//              it holds its rear until he steps back, it stands off in the opening until he hits, and it sets
//              nobody back. The step back and the hits are still his to give. A walker who is never set back
//              carries no count, and until the count comes nothing here is changed.
//   stands off after a strike, for the length the table gives the beat (beatTicks). If no hit comes, it rears
//              again by itself and strikes again; the cues of those beats are then set off from here.
//              The cues of the stand-off have one sender, this system: once, from its body, at the tick each
//              stand-off begins, however it began (kit/addenda/006, C13; the lead's ruling n2350 of Dec 4,
//              2026). The table's row of the step back sets off none of them.
//   flinches   the act `light spider`, which this system reports: the lantern held up to it while it is reared.
//   is hit     the act `hit spider`, which this system reports as the blade of the machete swings within reach of
//              its body while it stands off or has reared again by itself: a swing of `hitSwingMps`, or a sweep,
//              at whatever speed, whose path within that reach is `sweepM` long (./rig.ts; the deputy's note
//              n3808, point 3: a hand at a desk must win with an ordinary sweep). The sweep's path is the
//              hand's own, as is the speed of a hit: carrying the blade with the body does not count.
//   falls      the table comes to the state of the fallen spider, by the last `hit spider`, which this system reports.
//   is taken   the table comes to the flood of the escape (./rig.ts, `floodFrom`): the water takes the fallen spider
//              (the lead's ruling of Dec 10, 2026, 5:29 PM MT, point 3). From then on it is not drawn, no hand hits
//              or lights it and it stops nobody; it is gone when the walker comes back down the hall.
//
// The cues of a beat that hangs on an act are set off by the walk with the act. The cues of a beat that hangs on a
// state are set off here, at the tick the action begins and at the spider's place.
import type { Moving, PutBackContext, System, TickContext, Vec3, World } from '../../walk/contract.ts';
import { inRig, ownMoveM, type Carrier } from '../../walk/geometry.ts';
import { spiderDropTicks } from '../../walk/timing.ts';
import { add, bodyTurn, clamp, dist, distFlat, dot, facing, sub, turnBetween, turned } from '../math.ts';
import { handsRead } from '../hands.ts';
import { spiderShapes, type BodyShape } from '../reach.ts';
import { beatOf, routeIndex } from '../table.ts';
import { PAIRS, SIDES, SPIDER, SPIDER_DOES, carryAt, floorUnder, headingTo, homeOf, plantsAgain, spiderNumbers, spiderPose, standing, stumbles, type Foot, type SpiderAction, type SpiderPose, type SpiderNumbers, type SpiderSlot } from './rig.ts';

/** The actions in which the feet step to keep under the body. */
export const GAITS: readonly SpiderAction[] = ['come', 'standOff'];

function cue(ctx: TickContext, starts: string, p: Vec3): void {
  for (const id of beatOf(ctx.world, SPIDER, starts).cues ?? []) ctx.cue(id, p);
}

/**
 * The cues of the drop, in the order the table's row has them: the webs strain as the drop falls due (every cue
 * but the last), and the spider lands (the last). Kit/addenda/008, rule 10: the strain goes off when the table
 * comes to the state of the cut webs, the landing's cue with the landing.
 */
function dropCues(world: World): { strain: string[]; lands: string[] } {
  const cues = beatOf(world, SPIDER, SPIDER_DOES.drops).cues ?? [];
  return { strain: cues.slice(0, -1), lands: cues.slice(-1) };
}

/** A new action, from the tick it begins: it leads on from the carry the body has now. */
function begin(slot: SpiderSlot, action: SpiderAction, tick: number, n: SpiderNumbers, more: Partial<SpiderSlot> = {}): SpiderSlot {
  return { ...slot, own: false, catches: false, ...more, action, since: tick, from: carryAt(slot, tick, n) };
}

/** Up in the webs, whole: as before the webs are cut, and as after a set-back. */
function inWebs(world: World, tick: number, dropAt: number): SpiderSlot {
  const n = spiderNumbers(world);
  return { ...standing(world, 'webs', tick, { p: n.landed, yawDeg: n.upHallDeg }, 0), dropAt };
}

/** The feet one tick on: a step that has run its length is planted; in a gait, a foot that lies too far from its place steps; in a hold, one plants again. */
function stepFeet(slot: SpiderSlot, body: SpiderSlot['body'], before: SpiderSlot['body'], tick: number, world: World, n: SpiderNumbers, gait: boolean): Foot[] {
  const feet: Foot[] = slot.feet.map((f) => (f.began >= 0 && tick - f.began >= n.stepTicks ? { p: f.to, from: f.to, to: f.to, began: -1 } : f));
  if (gait) gaitSteps(feet, body, before, tick, world, n);
  // In a hold a foot plants again (./rig.ts, plantsAgain): lifted in a step and set down at its place under the body, the reared place while it rears.
  const again = plantsAgain(slot, feet, tick, n);
  if (again >= 0) feet[again] = { p: feet[again].p, from: feet[again].p, to: homeOf(world, n, body, again, slot.action === 'rear'), began: tick };
  return stumbleFeet(slot, feet, tick, world, n);
}

/** The feet with the stumble of a hit (./rig.ts, stumbles): the foot that stumbles at this tick begins its step. */
function stumbleFeet(slot: SpiderSlot, feet: Foot[], tick: number, world: World, n: SpiderNumbers): Foot[] {
  const trips = stumbles(slot, feet, tick, world, n);
  return trips ? feet.map((f, leg) => (leg === trips.leg ? { p: f.p, from: f.p, to: trips.to, began: tick } : f)) : feet;
}

/** The steps of a gait at a tick: a foot that lies too far from its place steps, in the order of the gait. */
function gaitSteps(feet: Foot[], body: SpiderSlot['body'], before: SpiderSlot['body'], tick: number, world: World, n: SpiderNumbers): void {
  // The two sets of four that step in turn: a leg and its neighbours never leave the floor together.
  const set = (leg: number): number => ((leg % PAIRS) + (leg < PAIRS ? 0 : 1)) % SIDES;
  const moved: Vec3 = sub(body.p, before.p);
  const lead = Math.hypot(moved[0], moved[2]) > 0 ? n.stepTriggerM * n.stepLead01 / Math.hypot(moved[0], moved[2]) : 0;
  const place = (leg: number): Vec3 => homeOf(world, n, body, leg);
  const hipOf = (leg: number): Vec3 => add(body.p, turned(bodyTurn(body.yawDeg, 0, 0), n.hips[leg]));
  const order = feet.map((_, leg) => leg).filter((leg) => feet[leg].began < 0).map((leg) => ({ leg, off: distFlat(feet[leg].p, place(leg)) })).sort((a, b) => b.off - a.off || a.leg - b.leg);
  for (const { leg, off } of order) {
    const forced = dist(hipOf(leg), feet[leg].p) > n.stepForcedReach01 * (n.upperM + n.lowerM);
    if (!forced && off <= n.stepTriggerM) continue;
    if (!forced && feet.some((f, other) => f.began >= 0 && set(other) !== set(leg))) continue;
    // It lands where its place will be when the step ends, and a little ahead of it, so that the body walks over it.
    const home = place(leg);
    const x = home[0] + moved[0] * (n.stepTicks + lead);
    const z = home[2] + moved[2] * (n.stepTicks + lead);
    feet[leg] = { p: feet[leg].p, from: feet[leg].p, to: [x, floorUnder(world, n, x, z), z], began: tick };
  }
}

/**
 * How far up the hall from where it landed the spider may come at this tick: the fight's distance behind the
 * walker, and never past its place in the fight. Where the walker stands at his place or behind it, that is its
 * place; where he stops short of his place, it stops short of its own, and is never onto him.
 */
function wantedM(slot: SpiderSlot, ctx: TickContext, n: SpiderNumbers): number {
  // Once it has given way it comes all the way to its place, wherever he stands: the fight is then where a walker who
  // goes by his own pace looks for it.
  if (gaveWay(slot, n)) return n.travelM;
  return clamp(dot(sub(ctx.walker.feet, n.landed), facing(n.upHallDeg)) - n.fightGapM, 0, n.travelM);
}

/** The body one tick on in a gait: it turns to the walker, and in the coming it goes up the hall after him. */
function stepBody(slot: SpiderSlot, ctx: TickContext, n: SpiderNumbers): { body: SpiderSlot['body']; cameM: number } {
  const dt = ctx.world.tickSeconds;
  let cameM = slot.cameM;
  if (slot.action === 'come') cameM = Math.min(Math.max(cameM, wantedM(slot, ctx, n)), cameM + n.comeSpeedMps * dt, n.travelM);
  const along = facing(n.upHallDeg);
  const p: Vec3 = [n.landed[0] + along[0] * cameM, n.landed[1], n.landed[2] + along[2] * cameM];
  const want = headingTo(p, ctx.walker.feet, slot.body.yawDeg);
  const turn = clamp(turnBetween(slot.body.yawDeg, want), -n.turnDegPerSecond * dt, n.turnDegPerSecond * dt);
  return { body: { p, yawDeg: slot.body.yawDeg + turn }, cameM };
}

/** The fallen spider as the flood has taken it: at its place in the fight, marked gone. */
function takenAway(world: World, tick: number, n: SpiderNumbers): SpiderSlot {
  return { ...standing(world, 'fallen', tick, { p: n.fight, yawDeg: headingTo(n.fight, n.walkerFight, n.upHallDeg) }, n.travelM), taken: true };
}

/** True from the state of the table at which the flood of the escape begins. */
function flooded(world: World, at: string, n: SpiderNumbers): boolean {
  const here = routeIndex(world, at);
  return here >= 0 && here >= n.floodFrom;
}

/** True once the spider has given way to this walker: it has set him back `mercySetBacks` times in this visit. */
export const gaveWay = (slot: SpiderSlot, n: Pick<SpiderNumbers, 'mercySetBacks'>): boolean => (slot.backs ?? 0) >= n.mercySetBacks;

// Keep just the body and hand positions paired with this blade read, never a reference into another state.
function bladeCarrier(walker: TickContext['before']['walker']): Required<Carrier> {
  return {
    rig: { p: [...walker.rig.p], yawDeg: walker.rig.yawDeg },
    sunkM: walker.sunkM ?? 0,
    head: { p: [...walker.head.p] },
    hands: { main: { p: [...walker.hands.main.p] }, other: { p: [...walker.hands.other.p] } },
  };
}

// A headset step moves the head and hands together inside the rig. A lean by itself must not swing a still blade.
function bladeMoveM(now: Vec3, by: Required<Carrier>, was: Vec3, wasBy: Required<Carrier>): number {
  const change = (p: Vec3, q: Vec3) => sub(inRig(p, by), inRig(q, wasBy));
  const shift = change(by.head.p, wasBy.head.p);
  const follows = (hand: 'main' | 'other') => {
    const d = change(by.hands[hand].p, wasBy.hands[hand].p);
    return distFlat(d, shift) < Math.hypot(d[0], d[2]);
  };
  if ((shift[0] !== 0 || shift[2] !== 0) && follows('main') && follows('other')) {
    const onFeet = (c: Required<Carrier>): Carrier => ({
      ...c, rig: { p: [c.head.p[0], c.rig.p[1], c.head.p[2]], yawDeg: c.rig.yawDeg },
    });
    return ownMoveM(now, onFeet(by), was, onFeet(wasBy));
  }
  return ownMoveM(now, by, was, wasBy);
}

function step(slot: SpiderSlot, ctx: TickContext): SpiderSlot {
  const { world, tick } = ctx;
  // The flood has taken it: nothing of it moves, is heard or is asked again.
  if (slot.taken) return slot;
  const n = spiderNumbers(world);
  const at = ctx.table().at;
  // The flood of the escape rises: the water takes the fallen spider, however the table came there.
  if (flooded(world, at, n)) return slot.action === 'fallen' ? { ...slot, taken: true } : takenAway(world, tick, n);
  const was = ctx.before.walker.table.at;
  const t = tick - slot.since;
  const inFight = at === n.states.rears || at === n.states.opening;

  // The body and the feet of this tick.
  const gait = GAITS.includes(slot.action);
  const moved = gait ? stepBody(slot, ctx, n) : { body: slot.body, cameM: slot.cameM };
  let now: SpiderSlot = { ...slot, body: moved.body, cameM: moved.cameM, feet: stepFeet(slot, moved.body, slot.body, tick, world, n, gait) };
  // The pose of this tick: a function of the slot, the tick and the world alone, made once and only where the tick
  // needs it (a cue's place, or the body's ball for a blade that swings or a light held up). A tick that needs
  // neither makes none (walk_builder's timing of the step: the lead's note n2550, point 7).
  const posed = now;
  let kept: SpiderPose | undefined;
  const pose = (): SpiderPose => (kept ??= spiderPose(posed, tick, world));
  let balls: BodyShape[] | undefined;
  const shapes = (): BodyShape[] => (balls ??= spiderShapes(posed, tick, world, pose()));

  // The hands (../hands.ts): a hit as the blade of the machete swings within reach of the body, the light as the lantern is held up to it.
  const hands = handsRead(ctx.before, world);
  // World motion still interrupts the wait in the webs and the quiet approach below.
  const movedM = hands.blade !== null && slot.blade !== null ? dist(hands.blade, slot.blade) : 0;
  const swings = hands.blade !== null && slot.blade !== null && movedM >= n.hitSwingMps * world.tickSeconds;
  // A hit may count while the spider stands off, or has reared again by itself: its body is at its place then, not in a lunge.
  const exposed = slot.action === 'standOff' || (slot.action === 'rear' && slot.own);
  const mayHit = at === n.states.opening && exposed;
  // Pair the blade even during the strike, so the first open tick can tell a swing from a step.
  const track = exposed || slot.action === 'strike';
  const carrier = track && hands.blade !== null ? bladeCarrier(ctx.before.walker) : null;
  const strokeM = carrier && slot.carrier && hands.blade !== null && slot.blade !== null
    ? bladeMoveM(hands.blade, carrier, slot.blade, slot.carrier) : 0;
  const fast = strokeM > 0 && strokeM >= n.hitSwingMps * world.tickSeconds;
  // Only two consecutive eligible reads add distance. A prior fast stroke still debounces.
  const handM = mayHit && slot.stood !== undefined ? strokeM : 0;
  const within = (fast || handM > 0) && hands.blade !== null && dist(hands.blade, shapes()[0].centre) <= n.hitReachM + shapes()[0].radiusM;
  // A sweep: the path the hand has taken the blade within reach while a hit may count, at whatever speed. What it
  // goes out of reach is not counted, and does not start the path again.
  const sweptM = mayHit && hands.blade !== null ? (slot.sweptM ?? 0) + (within ? handM : 0) : 0;
  const near = within && (fast || sweptM >= n.sweepM);
  const lit = hands.light !== null && hands.light[1] - ctx.before.walker.feet[1] >= n.lightHeightM && dist(hands.light, shapes()[1].centre) <= n.lightReachM + shapes()[1].radiusM;
  const hitNow = near && !slot.near && mayHit;
  // The light counts while the spider is reared: from when its body has risen, and once for each rear.
  const aimed = lit && at === n.states.rears && slot.action === 'rear' && t >= n.rearRiseTicks;
  const litNow = aimed && !slot.lit;
  const { sweptM: _swept, stood: _stood, carrier: _carrier, ...unswept } = now;
  now = {
    ...unswept, near, lit: aimed, blade: hands.blade,
    ...(carrier ? { carrier } : {}),
    ...(mayHit ? { stood: [...ctx.before.walker.feet] as Vec3 } : {}),
    ...(sweptM > 0 ? { sweptM } : {}),
  };

  if (hitNow) {
    const r = ctx.act({ verb: n.hit.verb, thing: n.hit.thing }, { p: pose().p });
    if (r.ok) {
      if (r.walker.at === n.states.fallen) {
        cue(ctx, SPIDER_DOES.falls, pose().p);
        return begin(now, 'fall', tick, n);
      }
      // As the body is thrown a foot stumbles back with it, from the tick of the hit on.
      const hurt = begin(now, 'hurt', tick, n);
      return { ...hurt, feet: stumbleFeet(hurt, hurt.feet, tick, world, n) };
    }
  }
  // The table has come to the fallen spider by another way than a hit seen here: it falls all the same.
  if (ctx.table().at === n.states.fallen && slot.action !== 'fall' && slot.action !== 'fallen') {
    cue(ctx, SPIDER_DOES.falls, pose().p);
    if (slot.action === 'webs' || slot.action === 'drop') return { ...standing(world, 'fallen', tick, { p: n.fight, yawDeg: n.upHallDeg }, n.travelM), near, lit: aimed, blade: hands.blade };
    return begin(now, 'fall', tick, n);
  }

  switch (slot.action) {
    case 'webs': {
      const cut = at === n.states.webs && was !== n.states.webs && slot.dropAt < 0;
      const due = slot.dropAt >= 0 && tick >= slot.dropAt && (at === n.states.webs || inFight);
      const late = slot.dropAt < 0 && inFight;
      if (!slot.waits && !cut && !due && !late) return now;
      // The webs strain once, as the drop falls due: the cues of the beat but its last.
      if (!slot.waits) for (const id of dropCues(ctx.world).strain) ctx.cue(id, pose().p);
      // It drops only onto a place the walker stands the fight's distance from, or more, seen from above; until
      // then it waits in the webs, in plain sight, however long he stays (kit/addenda/008, rule 10).
      const offM = distFlat(ctx.walker.feet, n.landed);
      if (offM < n.fightGapM) {
        // The wait has an end: after a stand-off's length it drops all the same, once he is clear of where its body comes down.
        // It runs only while his blade is still: a swing starts it again, so one who still works the blade at the webs
        // is waited for, as he was before the wait had an end (the deputy's note n3853: the person at the desktop
        // cuts the webs before the take does and follows its hand there).
        const waitsSince = swings ? tick : slot.waitsSince ?? tick;
        if (tick - waitsSince < n.standOffTicks || offM < n.clearM) return { ...now, dropAt: -1, waits: true, waitsSince };
      }
      const { waits: _waits, waitsSince: _waitsSince, ...free } = now;
      return begin(free, 'drop', tick, n, { dropAt: -1 });
    }
    case 'drop': {
      if (t < n.dropTicks) return now;
      // It lands: the last cue of the beat, where its body comes down.
      for (const id of dropCues(ctx.world).lands) ctx.cue(id, pose().p);
      return begin(now, 'land', tick, n);
    }
    case 'land':
      return t >= n.landTicks ? begin(now, 'come', tick, n) : now;
    case 'come': {
      // It has come as far as it may: to its place, or to the fight's distance from a walker who stands short of his.
      const there = now.cameM >= wantedM(slot, ctx, n) && now.feet.every((f) => f.began < 0);
      if (!there) return now;
      if (!inFight) {
        // The table still stands at the cut webs: a walker who is backing up the hall is followed; to one who backs
        // no farther the spider reports the table's going to the rear itself, wherever he stands in the hall.
        const backs = dot(sub(ctx.walker.feet, ctx.before.walker.feet), facing(n.upHallDeg)) > 0;
        const { quietSince: _quiet, ...came } = now;
        // Once it has given way it tells no going itself: it waits at its place for him to come into his.
        if (at !== n.states.webs || backs || gaveWay(slot, n)) return came;
        // He backs no farther. It is one who gives nothing more that is met where he stands: his feet still and his
        // blade still for a stand-off's length. One who still walks or works the blade short of his place is
        // waited for, as before the spider told the going itself (the deputy's note n3853).
        const gives = swings || distFlat(ctx.walker.feet, ctx.before.walker.feet) > 0;
        const quietSince = gives ? tick : slot.quietSince ?? tick;
        if (tick - quietSince < n.standOffTicks || !ctx.act({ verb: n.meets.verb }).ok) return { ...came, quietSince };
        now = came;
      }
      cue(ctx, SPIDER_DOES.rears, pose().p);
      return begin(now, 'rear', tick, n);
    }
    case 'rear': {
      if (litNow) {
        const r = ctx.act({ verb: n.light.verb, thing: n.light.thing }, { p: pose().p });
        if (r.ok) return begin(now, 'flinch', tick, n);
      }
      // The table's step back: the strike goes past. It never starts before the body has risen.
      if (!slot.own && at === n.states.opening) return t >= n.rearRiseTicks ? begin(now, 'strike', tick, n) : now;
      // Once it has given way it holds the rear and does not strike: the step back is his to give, late as he likes.
      if (t < n.rearTicks || gaveWay(slot, n)) return now;
      // The rear has run its length: the strike gets a walker who is in its reach.
      if (slot.own) cue(ctx, SPIDER_DOES.strikes, pose().p);
      return begin(now, 'strike', tick, n, { own: slot.own, catches: true });
    }
    case 'strike': {
      // The mercy: once it has set this walker back `mercySetBacks` times in this visit, its strike gets nobody.
      if (slot.catches && !gaveWay(slot, n) && t === n.strikeOutTicks && distFlat(ctx.walker.feet, slot.body.p) <= n.strikeReachM) ctx.setBack(n.setBackWhat);
      if (t < n.strikeTicks) return now;
      // The stand-off begins: its cues, once, from the body, whoever began the strike (the table's step back or
      // the spider itself) and whenever the step back came (kit/addenda/006, C13; the lead's ruling n2350).
      cue(ctx, SPIDER_DOES.standsOff, pose().p);
      return begin(now, 'standOff', tick, n);
    }
    case 'standOff': {
      // Once it has given way it stands off in the opening for as long as he takes over his hit.
      if (t < n.standOffTicks || now.feet.some((f) => f.began >= 0) || (at === n.states.opening && gaveWay(slot, n))) return now;
      cue(ctx, SPIDER_DOES.rears, pose().p);
      return begin(now, 'rear', tick, n, { own: at === n.states.opening });
    }
    case 'hurt':
    case 'flinch': {
      if (t < (slot.action === 'hurt' ? n.hurtTicks : n.flinchTicks)) return now;
      cue(ctx, SPIDER_DOES.rears, pose().p);
      return begin(now, 'rear', tick, n);
    }
    case 'fall':
      return t >= n.fallTicks ? begin(now, 'fallen', tick, n) : now;
    case 'fallen':
      return now;
  }
}

function make(world: World, at: string): SpiderSlot {
  const n = spiderNumbers(world);
  const here = routeIndex(world, at);
  if (flooded(world, at, n)) return takenAway(world, 0, n);
  if (at === n.states.webs) return inWebs(world, 0, spiderDropTicks(world));
  if (here < routeIndex(world, n.states.webs)) return inWebs(world, 0, -1);
  const atFight = { p: n.fight, yawDeg: headingTo(n.fight, n.walkerFight, n.upHallDeg) };
  if (at === n.states.rears) return standing(world, 'rear', 0, atFight, n.travelM);
  if (at === n.states.opening) return standing(world, 'standOff', 0, atFight, n.travelM);
  return standing(world, 'fallen', 0, atFight, n.travelM);
}

/** The spider's system. Its body stops nobody on the blockout: no shape is handed to the walk for it. */
export const spiderSystem: System<SpiderSlot> = {
  name: SPIDER,
  make: (at) => make(at.world, at.table.at),
  step,
  moving: (): Moving => ({ shapes: [], waters: [], floors: [] }),
  putBack(slot: SpiderSlot, back: PutBackContext): SpiderSlot {
    const n = spiderNumbers(back.world);
    // The spider's own set-back: whole again, back up in the webs; it drops again a beat after the walker's return.
    if (back.row.to !== n.states.webs) {
      // A placement elsewhere breaks the pair too. It is not another setback by the spider.
      if (!slot.carrier && !slot.stood && !slot.sweptM) return slot;
      const { carrier: _carrier, stood: _stood, sweptM: _swept, ...rest } = slot;
      return { ...rest, near: false };
    }
    // The count of its set-backs in this visit goes with it up into the webs.
    return { ...inWebs(back.world, back.tick, back.tick + spiderDropTicks(back.world)), backs: (slot.backs ?? 0) + 1 };
  },
};
