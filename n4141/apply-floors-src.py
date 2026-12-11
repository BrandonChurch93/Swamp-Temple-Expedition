#!/usr/bin/env python3
"""note n4130: the flooded room's made.ts lets a joined floor's made file through: the place of a part with a made file is its thing's of the
layout or, where it is no thing, the box the walk joins (`joinsOf`). Text edits by exact match, each once; nothing else moves."""
import sys
p = f'{sys.argv[1]}/src/scenes/flooded/made.ts'; text = open(p, encoding='utf8').read()
EDITS = [
("import { poseOf, shapeOf, thingsOf, type Thing } from '../logrun/blockout.ts';\n",
 "import { joinsOf, joinStandIn, poseOf, shapeOf, thingsOf, type Join, type Thing } from '../logrun/blockout.ts';\n"),
("""const thingOf = (sources: WalkSources, part: string): Thing | undefined => thingsOf(sources, UNIT).find((t) => t.part === part);
""",
"""const thingOf = (sources: WalkSources, part: string): Thing | undefined => thingsOf(sources, UNIT).find((t) => t.part === part);

/**
 * The joined floor of this room a part is, as the blockout itself finds it, or nothing: where the layout lists no
 * floor under the room's way, the blockout joins the floors on both sides with a box (`joinsOf`,
 * src/scenes/logrun/blockout.ts). Never a list typed by hand, never a match on the words of an id; a joined floor
 * of another room is none of this room's. Its made file is drawn only: what carries the walker stays the box
 * (the deputy's note n4126 of Dec 11, 2026: "A floor is held to its own box or area of the layout, never left out
 * of a check"; `made.test.ts` holds the file to that box).
 */
const joinOf = (sources: WalkSources, part: string): Join | undefined => joinsOf(sources, UNIT).find((j) => j.part === part);
"""),
(""" * the stand-in is moved from the layout's place. Every other thing is drawn as it was.
""",
""" * the stand-in is moved from the layout's place, and each grey box of a joined floor that a made file is handed
 * in for drawn as that file, moved likewise. Every other thing is drawn as it was.
"""),
("""    const at = thing ? poseOf(thing.solid).p : undefined;
""",
"""    const join = thing ? undefined : joinOf(sources, t.part);
    const at = thing ? poseOf(thing.solid).p : join ? joinStandIn(UNIT, join).pose.p : undefined;
"""),
("""    const thing = thingOf(sources, t.part);
    if (!thing) return [];
""",
"""    const thing = thingOf(sources, t.part);
    const join = thing ? undefined : joinOf(sources, t.part);
    if (join) {
      // A joined floor's made file goes back to the blockout's own grey box, moved as the file is moved.
      const box = joinStandIn(UNIT, join);
      return [{ ...box, pose: { p: [box.pose.p[0] + t.pose.p[0], box.pose.p[1] + t.pose.p[1], box.pose.p[2] + t.pose.p[2]], q: box.pose.q } }];
    }
    if (!thing) return [];
"""),
(""" * and as no stand-in, with no turn, from the file the table names; it is a thing of the layout; and no made shape
 * is drawn that is not handed in.
""",
""" * and as no stand-in, with no turn, from the file the table names; it is a thing of the layout, or a floor that
 * the blockout joins in this room; and no made shape is drawn that is not handed in.
"""),
("""    if (!thingOf(sources, row.part)) faults.push(`${row.part}: it is no thing of the layout`);
""",
"""    if (!thingOf(sources, row.part) && !joinOf(sources, row.part)) faults.push(`${row.part}: it is no thing of the layout`);
"""),
]
for a, b in EDITS:
    assert text.count(a) == 1, a[:60]
    text = text.replace(a, b)
open(p, 'w', encoding='utf8').write(text); print('made.ts:', len(EDITS), 'edits')
