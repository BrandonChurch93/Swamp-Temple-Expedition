// The sample causeway head (kit/03-METHOD.md, Hero things; kit/08-BUILD-ORDER.md, Phase 3, One hero thing):
// one head of the causeway as a built model, sculpted by Blender script from its sheet, placed where
// world/layout.json has the head it stands for. It draws nothing itself: it returns the thing the
// causeway's own drawing hands to the engine (src/core/draw.ts, `BuiltModel`). The model's file, its
// sha256 and the name of the layout's thing stand in model.json, the table the bake writes.
import { turnAboutY, type BuiltModel } from '../../../core/draw.ts';
import type { LayoutSolid, WalkSources } from '../../../walk/sources.ts';
import { areaOf, partOf, solidOf } from '../../area.ts';
import { UNIT } from '../system.ts';
import record from './model.json';

/** The table of the made model, as the bake wrote it. */
export const headRecord = record;

/** The thing of the layout the sample head stands for. */
export function sampleHeadSolid(sources: WalkSources): LayoutSolid {
  return solidOf(areaOf(sources, UNIT), record.layoutSolid);
}

/**
 * The sample head as a thing to draw: the model's file, standing with the middle of its foot on the
 * middle of the foot of the layout's box, turned as the layout turns it. The model is in true metres
 * and the pose never scales it.
 */
export function sampleHead(sources: WalkSources): BuiltModel {
  const solid = sampleHeadSolid(sources);
  const [x, y, z] = solid.centre;
  const tall = solid.size?.[1];
  if (tall === undefined) throw new Error(`src/scenes/${UNIT}/sample: "${solid.name}" of world/layout.json has no size.`);
  return {
    is: 'model',
    part: partOf(UNIT, solid.name),
    unit: UNIT,
    standIn: false,
    file: record.file,
    pose: { p: [x, y - tall / 2, z], q: turnAboutY(solid.turn_y_deg ?? 0) },
  };
}
