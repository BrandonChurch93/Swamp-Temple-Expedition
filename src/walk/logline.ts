// The three logs (kit/02-SUBJECT.md, How danger works; kit/08-BUILD-ORDER.md, Phase 2, step 3): what the test of
// the logs is given. The logs, the walls and the piers are read from world/layout.json; the swing's time and
// phase, the reach of the spikes and the walker's line are the keys of walk.build; the swing's width is the
// layout's `travel`. Nothing here moves a log: the swing is a mechanism of the unit's own folder.
import type { BoxShape, Vec3 } from './contract.ts';
import type { InputList } from './inputs.ts';
import { INPUT_LIST_FORMAT } from './inputs.ts';
import type { LayoutArea, LayoutSolid, WalkSources } from './sources.ts';
import { SET_BACK_PRESET } from './state.ts';
import { actsFrom } from './step.ts';
import { allSetBacks, buildWalkTable } from './table.ts';
import type { SetBackRow } from './types.ts';

/** The swing the test is given. */
export interface Swing {
  /** One swing, there and back, in seconds: one time for every log. */
  seconds: number;
  /** Where each log is in its swing at tick 0, as a share of a whole swing. */
  phaseTurns: readonly number[];
  /** How far each log's middle goes to each side of the axis, in metres. */
  widthM: readonly number[];
  /** How far the spikes reach beyond the log to each side, in metres. */
  spikeReachM: number;
}

export interface LogRun {
  area: LayoutArea;
  logs: LayoutSolid[];
  /** The set-back of the logs with every log swinging, its preset, the state beside the logs and the state past them. */
  row: SetBackRow;
  preset: string;
  beside: string;
  past: string;
  swing: Swing;
  /** The inner faces of the two walls and of the piers, as distances from the axis, and the piers' near and far faces along the way. */
  wallM: number;
  pierM: number;
  pierNearZ: number;
  pierFarZ: number;
  /** The scripted walker's line, as places of the plan from the sill on: [x, z]. */
  line: [number, number][];
  /** Where the walker's body is wholly past the third log: his feet at or beyond this z. */
  farSideZ: number;
}

const boxOf = (s: LayoutSolid): BoxShape => ({ kind: 'box', centre: [s.centre[0], s.centre[1], s.centre[2]], size: [s.size?.[0] ?? 0, s.size?.[1] ?? 0, s.size?.[2] ?? 0], turnYDeg: s.turn_y_deg ?? 0 });
export const shapeOfSolid = boxOf;

/** The shape of a spiked log seen from above, with its middle `acrossM` from where it hangs: 0.75 m by 1.6 m with the kit's numbers. */
export function logShape(log: LayoutSolid, spikeReachM: number, acrossM: number): BoxShape {
  const thick = log.size?.[0] ?? 0;
  return { kind: 'box', centre: [log.centre[0] + acrossM, log.centre[1], log.centre[2]], size: [thick + 2 * spikeReachM, thick + 2 * spikeReachM, log.length ?? 0], turnYDeg: 0 };
}

/** Where a log's middle is at a time, across the corridor from where it hangs: a smooth swing, a function of the time alone. */
export function swingAt(swing: Swing, log: number, seconds: number): number {
  return swing.widthM[log] * Math.sin(2 * Math.PI * (seconds / swing.seconds + swing.phaseTurns[log]));
}

/** The log run as the layout, the table and walk.build give it. It says in words what it cannot read. */
export function logRunOf(sources: WalkSources): LogRun {
  const table = buildWalkTable(sources);
  const build = sources.config.walk.build;
  const body = sources.config.walk.bodyWidthM;
  const rows = allSetBacks(table);
  const swings = (a: LayoutArea): LayoutSolid[] => a.solids.filter((s) => s.moves && s.travel !== undefined && s.length !== undefined);
  const areas = sources.layout.areas.filter((a) => swings(a).length > 0 && a.obstacles.some((o) => rows.some((r) => r.id === o.name)));
  if (areas.length !== 1) throw new Error(`The log run: ${areas.length} areas of world/layout.json have things that swing and a set-back; one is looked for.`);
  const area = areas[0];
  const logs = swings(area);
  if (!logs.every((l) => l.axis === 'z' && l.centre[0] === 0 && (l.travel?.[0] ?? 0) > 0)) throw new Error('The log run: the logs of world/layout.json do not lie along z on the axis and swing across it, as this line is written for.');
  const row = rows.find((r) => area.obstacles.some((o) => o.name === r.id));
  if (!row) throw new Error('The log run: the table has no set-back for it.');
  const beside = row.obstacle[0];
  const past = actsFrom(table, beside).find((a) => a.by === 'walker' && a.thing === undefined && !row.obstacle.includes(a.to))?.to;
  if (past === undefined) throw new Error('The log run: the table has no way on from beside the logs.');
  if (build.logSwingPhaseTurns.length !== logs.length) throw new Error('The log run: walk.build.logSwingPhaseTurns has not one phase for each log of world/layout.json.');

  if (build.logLineSide !== 'left' && build.logLineSide !== 'right') throw new Error('The log run: walk.build.logLineSide names no side.');
  const side = build.logLineSide === 'left' ? -1 : 1;
  const faces = (kind: string): LayoutSolid[] => area.solids.filter((s) => s.kind === kind && !s.moves && s.centre[0] * side > 0 && s.size !== undefined);
  const inner = (s: LayoutSolid): number => Math.abs(s.centre[0]) - s.size![0] / 2;
  const walls = faces('wall');
  const piers = faces('pillar');
  if (walls.length === 0 || piers.length === 0) throw new Error('The log run: world/layout.json has no wall or no pier on the side of the line.');
  const wallM = Math.min(...walls.map(inner));
  const pierM = Math.min(...piers.map(inner));
  const pierNearZ = Math.max(...piers.map((s) => s.centre[2] + s.size![2] / 2));
  const pierFarZ = Math.min(...piers.map((s) => s.centre[2] - s.size![2] / 2));
  const nearEnd = Math.max(...logs.map((l) => l.centre[2] + l.length! / 2));
  const farEnd = Math.min(...logs.map((l) => l.centre[2] - l.length! / 2));

  // The line: from the sill to the wall before the first log, along the wall, in before the piers, and past them.
  const alongWall = side * (wallM - body / 2 - build.logLineGapFromWallM);
  const pastPier = side * (pierM - body / 2 - build.logLineGapFromWallM);
  const inBy = pierNearZ + body / 2;
  const line: [number, number][] = [
    [alongWall, nearEnd + body],
    [alongWall, inBy + build.logLineStepInAlongM],
    [pastPier, inBy],
    [pastPier, pierFarZ - body],
  ];
  return {
    area, logs, row, preset: `${SET_BACK_PRESET}.${row.to}`, beside, past,
    swing: { seconds: build.logSwingSeconds, phaseTurns: build.logSwingPhaseTurns, widthM: logs.map((l) => l.travel![0]), spikeReachM: build.logSpikeReachM },
    wallM, pierM, pierNearZ, pierFarZ, line, farSideZ: farEnd - body / 2,
  };
}

/**
 * The list of one scripted walker: he waits on the sill for `startSeconds`, then walks the line at
 * walk.walkSpeedMps without stopping. `line` is the logged line, or another one to try (the axis).
 */
export function logList(run: LogRun, startSeconds: number, line: readonly [number, number][] = run.line): InputList {
  return {
    format: INPUT_LIST_FORMAT,
    what: `The three logs: a start from the sill ${startSeconds.toFixed(1)} s into the swing, along the logged line.`,
    preset: run.preset,
    steps: [{ do: 'wait', seconds: startSeconds }, ...line.map((p) => ({ do: 'walk to' as const, p }))],
  };
}

/** The point of the sill: where the set-back of the logs puts the walker. */
export const sillOf = (run: LogRun): Vec3 => [run.row.point[0], run.row.point[1], run.row.point[2]];
