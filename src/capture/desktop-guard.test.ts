import { expect, it } from 'vitest';
import type { TickInputs } from '../walk/contract.ts';
import { DesktopDevice } from './desktop.ts';
import { desktopInputAllowed, LiveHands } from './interface.ts';

it('allows desktop mapping only on an unwritten live page outside a session', () => {
  expect(desktopInputAllowed('live', 'page', false, 0)).toBe(true);
  expect(desktopInputAllowed('live', 'take', false, 0)).toBe(false);
  expect(desktopInputAllowed('live', 'still', false, 0)).toBe(false);
  for (const mode of ['probe', 'autopilot', 'capture'] as const) {
    expect(desktopInputAllowed(mode, 'page', false, 0)).toBe(false);
  }
  expect(desktopInputAllowed('live', 'page', true, 0)).toBe(false);
  expect(desktopInputAllowed('live', 'page', false, 1)).toBe(false);
});

it('maps only fresh unwritten desktop input and keeps the raw pose for handoff', () => {
  const desktop = new DesktopDevice({
    eyeHeightM: 1.6, loweredHeadM: 1, mouseDegreesPerPixel: 1, pitchLimitDegrees: 80,
    handSideM: 0.2, handDownM: 0.3, handNearM: 0.4, handFarM: 1, handWheelStepM: 0.1,
  });
  const live = new LiveHands(desktop);
  const headset = desktop.take();
  const move = { forward: 0, right: 1, run: true };
  const mapped: TickInputs[] = [];
  const take = (session = false, written = false) =>
    live.take(session, written, () => headset, input => {
      mapped.push(input);
      return { ...input, move };
    });

  desktop.press(0);
  desktop.key('KeyW', true);
  const raw = desktop.take();
  expect(take(true)).toEqual(headset);
  expect(take(false, true)).toEqual(raw);
  expect(mapped).toHaveLength(0);
  desktop.mouseMove(5, 0);
  const fresh = { ...raw, turnDeg: -5 };
  expect(take()).toEqual({ ...fresh, move });
  expect(mapped).toEqual([fresh]);

  desktop.restart();
  expect(take()).toEqual(fresh);
  expect(take(false, true)).toBeNull();
  live.left();
  expect(take()).toEqual({ ...raw, move: headset.move });
  expect(desktop.take().grip).toEqual({ main: true, other: false });
  live.again();
  expect(take()).toBeNull();
  expect(desktop.take()).toEqual(headset);
  expect(mapped).toHaveLength(1);
});
