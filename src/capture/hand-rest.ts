// Where a hand rests when no input moves it (the lead's ruling 4, Dec 3, 2026): at the desktop place, beside,
// below and before the head, each hand on its own side, and never at the head, where the eyes would sit inside it.
//
// One function gives that pose: `handAtRest`. Every folder that needs the place calls it and copies nothing of
// its sum: the walk for the inputs of a walker who does nothing, a tool or a folder's own picture for a still
// with no take, the engine's devices for a hand they do not track. It reads three keys of `engine` in
// config/showcase.json by their names, from the object it is handed (the config's `engine`, or a cut of the
// config that carries the three paths of HAND_REST_PATHS).
//
// This file may be imported by src/walk/ without a circle: it imports ./hand-side.ts, which imports nothing,
// and types only from the walk's contract, which are gone when the code runs.
import type { HandName, Pose, Quat, Vec3 } from '../walk/contract.ts';
import { MAIN_HAND_SIDE } from './hand-side.ts';

/** The three keys of `engine` that say where a hand rests. */
export interface HandRestKeys {
  /** engine.desktopHandSideM: how far to its own side of the head. */
  desktopHandSideM: number;
  /** engine.desktopHandDownM: how far below the eyes. */
  desktopHandDownM: number;
  /** engine.desktopHandNearM: how far ahead a hand rests. */
  desktopHandNearM: number;
}

/** The paths of those keys from the top of the config, for the `config-paths.ts` of a folder that calls `handAtRest` on the page. */
export const HAND_REST_PATHS: readonly string[] = ['engine.desktopHandSideM', 'engine.desktopHandDownM', 'engine.desktopHandNearM'];

/** Where a device holds a hand: turned from the way the head faces, tilted from the flat, reached out from the shoulder. */
export interface HandHold {
  /** The turn to the left of the way the head faces, in degrees. */
  yawDeg: number;
  /** The tilt up from the flat, in degrees. */
  pitchDeg: number;
  /** How far the hand is reached out ahead, in metres. */
  reachM: number;
}

const RAD = Math.PI / 180;

/** A turn to the left about the upright by `yawDeg`, then a tilt up by `pitchDeg` about the thing's own side. */
export function turnOf(yawDeg: number, pitchDeg: number): Quat {
  const [sy, cy] = [Math.sin((yawDeg * RAD) / 2), Math.cos((yawDeg * RAD) / 2)];
  const [sx, cx] = [Math.sin((pitchDeg * RAD) / 2), Math.cos((pitchDeg * RAD) / 2)];
  return [cy * sx, sy * cx, 0 - sy * sx, cy * cx];
}

/** The way a turn looks: its turn to the left about the upright and its tilt up from the flat, in degrees. A lean to a side is left out. */
export function lookOf(q: Quat): { yawDeg: number; pitchDeg: number } {
  const [x, y, z, w] = q;
  // Where the turn carries "ahead" (-z).
  const ahead: Vec3 = [-2 * (x * z + w * y), 2 * (w * x - y * z), 2 * (x * x + y * y) - 1];
  // `+ 0` makes a zero of either sign the plain zero, so that a head that looks straight ahead gives a hand turned by exactly nothing.
  return { yawDeg: Math.atan2(-ahead[0], -ahead[2]) / RAD + 0, pitchDeg: Math.asin(Math.min(1, Math.max(-1, ahead[1]))) / RAD + 0 };
}

/**
 * The one sum of a hand's place. From the head: `desktopHandSideM` to the hand's own side, across the way the
 * head faces; `desktopHandDownM` straight down; then `reachM` out along the hold. In the frame the head's place
 * is given in (the rig's: -z ahead, +x the walker's right, +y up). The desktop's mouse and wheel hold a hand
 * this way; `handAtRest` is this with nothing held out.
 */
export function handHeld(hand: HandName, headAt: Vec3, headYawDeg: number, engine: HandRestKeys, hold: HandHold): Pose {
  // Which side the main hand is on: ./hand-side.ts.
  const right = (hand === 'main') === (MAIN_HAND_SIDE === 'right');
  const side = right ? engine.desktopHandSideM : -engine.desktopHandSideM;
  const [faces, yaw, pitch] = [headYawDeg * RAD, (headYawDeg + hold.yawDeg) * RAD, hold.pitchDeg * RAD];
  const p: Vec3 = [
    headAt[0] + side * Math.cos(faces) - Math.sin(yaw) * Math.cos(pitch) * hold.reachM,
    headAt[1] - engine.desktopHandDownM + Math.sin(pitch) * hold.reachM,
    headAt[2] - side * Math.sin(faces) - Math.cos(yaw) * Math.cos(pitch) * hold.reachM,
  ];
  return { p, q: turnOf(headYawDeg + hold.yawDeg, hold.pitchDeg) };
}

/**
 * A hand's pose at rest, from the head's pose and the three keys: beside the head on the hand's own side, below
 * the eyes, and ahead by `desktopHandNearM` along the way the head looks, turned as the head looks. In the
 * frame of the head's pose.
 */
export function handAtRest(hand: HandName, head: Pose, engine: HandRestKeys): Pose {
  const look = lookOf(head.q);
  return handHeld(hand, head.p, look.yawDeg, engine, { yawDeg: 0, pitchDeg: look.pitchDeg, reachM: engine.desktopHandNearM });
}
