import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from './config-facts.ts';
import { faultsOf, NO_TURN, standInsOf, turnAboutY, type DrawList, type FolderDrawing, type StandIn } from './draw.ts';

const ROOT = resolve(__dirname, '..', '..');
const units = Object.keys((readRawConfig(ROOT) as { units: Record<string, unknown> }).units);
const unit = units[0];

/** A small folder: a slab of floor, a wall along one side, a sheet of water, a log that swings with the tick, and a line of words. */
const folder: FolderDrawing<{ swingTicks: number; taken: boolean }> = {
  slot: 'small',
  draw(part, tick) {
    const list: DrawList = [
      { is: 'standin', part: 'small.floor', unit, standIn: true, shape: { kind: 'floor', outline: [[-2, -3], [2, -3], [2, 3], [-2, 3]], thicknessM: 0.2 }, pose: { at: [0, 0, 0], turn: NO_TURN } },
      { is: 'standin', part: 'small.wall', unit, standIn: true, shape: { kind: 'wall', outline: [[-2, -3], [-2, 3]], heightM: 3, thicknessM: 0.3, closed: false }, pose: { at: [0, 0, 0], turn: NO_TURN } },
      { is: 'standin', part: 'small.water', unit, standIn: true, shape: { kind: 'water', outline: [[2, -3], [6, -3], [6, 3], [2, 3]], depthM: 1 }, pose: { at: [0, -0.4, 0], turn: NO_TURN } },
      { is: 'standin', part: 'small.log', piece: 'trunk', unit, standIn: true, shape: { kind: 'cylinder', size: [0.45, 0.45, 1.6], axis: 'z' }, pose: { at: [0, 1.2, 0], turn: turnAboutY((360 * (tick % part.swingTicks)) / part.swingTicks) } },
      { is: 'standin', part: 'small.log', piece: 'spike', unit, standIn: true, shape: { kind: 'box', size: [0.75, 0.05, 0.05] }, pose: { at: [0, 1.2, 0], turn: turnAboutY((360 * (tick % part.swingTicks)) / part.swingTicks) } },
    ];
    return part.taken ? list : [...list, { is: 'words', id: 'small.take', unit, text: 'Take the machete.', at: [0.5, 1.5, -1], letterHeightM: 0.05, why: 'the machete was never picked up' }];
  },
};

describe('the drawing contract', () => {
  it('lets a folder say what stands in the world at a tick, as plain data, and finds nothing wrong with it', () => {
    const list = folder.draw({ swingTicks: 240, taken: false }, 60);
    expect(faultsOf(list, units)).toEqual([]);
    expect(JSON.parse(JSON.stringify(list))).toEqual(list);
    expect(list.filter((t) => t.is === 'words').map((t) => (t.is === 'words' ? t.text : ''))).toEqual(['Take the machete.']);
    expect(folder.draw({ swingTicks: 240, taken: true }, 60).some((t) => t.is === 'words')).toBe(false);
  });

  it('gives the same list for the same part of the state and the same tick, and moves a thing only with them', () => {
    const part = { swingTicks: 240, taken: false };
    expect(folder.draw(part, 60)).toEqual(folder.draw({ ...part }, 60));
    const log = (tick: number) => (folder.draw(part, tick)[3] as StandIn).pose.turn;
    expect(log(0)).toEqual(NO_TURN);
    expect(log(60)[1]).toBeCloseTo(Math.SQRT1_2, 12);
    expect(log(60)).toEqual(log(300));
    expect(log(60)).not.toEqual(log(61));
  });

  it('finds every stand-in in the list the picture is drawn from, by the flag in the data', () => {
    const list = folder.draw({ swingTicks: 240, taken: false }, 0);
    const flagged = standInsOf(list);
    expect(flagged.length).toBe(5);
    expect(flagged.every((s) => s.standIn === true)).toBe(true);
    expect([...new Set(flagged.map((s) => s.part))]).toEqual(['small.floor', 'small.wall', 'small.water', 'small.log']);
  });

  it('names what is wrong with a list, a line a fault', () => {
    const good = folder.draw({ swingTicks: 240, taken: false }, 0);
    const broken = JSON.parse(JSON.stringify(good)) as any[];
    broken[0].standIn = false;
    broken[1].unit = 'nowhere';
    broken[2].shape.outline = [[0, 0], [1, 1]];
    broken[3].pose.turn = [0, 1, 0, 1];
    broken[4].piece = 'trunk';
    broken[4].shape.size = [0.75, 0, 0.05];
    broken[5].letterHeightM = 0;
    broken[5].why = '';
    broken.push({ is: 'model', part: 'small.idol', unit, standIn: true, file: '', pose: { at: [0, 0, Number.NaN], turn: NO_TURN } });
    broken.push({ is: 'sprite', unit });
    expect(faultsOf(broken, units)).toEqual([
      'thing 0 (small.floor): it is a stand-in and does not carry the flag',
      'thing 1 (small.wall): its unit "nowhere" is not a unit of the config',
      'thing 2 (small.water): its outline has fewer than 3 points',
      'thing 3 (small.log): its turn is not a unit quaternion (length 1.4142135623730951)',
      'thing 4 (small.log): the part and piece "small.log" / "trunk" stand twice in the list',
      'thing 4 (small.log): the sizes of its box are not three numbers above zero',
      'thing 5: the height of its letters is not a number above zero',
      'thing 5: its reason is empty',
      'thing 6 (small.idol): its place is not three numbers',
      'thing 6 (small.idol): it is a built model and carries the flag of a stand-in',
      'thing 6 (small.idol): its model names no file',
      'thing 7: "sprite" is not a kind of thing of the contract',
    ]);
  });

  it('carries no three.js type across the line between two folders, and reads no clock and no random number', () => {
    const text = readFileSync(resolve(__dirname, 'draw.ts'), 'utf8');
    expect(text).not.toMatch(/from\s+['"]three['"]|import\s*\(/);
    expect(text).not.toMatch(/Math\.random|Date\.now|performance\.now/);
    expect([...text.matchAll(/^import\s.*$/gm)]).toEqual([]);
  });
});
