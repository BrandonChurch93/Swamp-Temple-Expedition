// The builds of the site for the dark bay's test (tests/world/dark-bay.test.mjs): the site as it ships, but for
// a few numbers of the look file, set in the build's own memory and written nowhere. Which build is made is
// said by the word DARK_BAY_BUILD of the build's surroundings:
//
// - `out` (and where no word is given): the carried light burns 0 times in the log run
//   (`inside.lanternTimesByArea` of config/look.json, the look's own key for a room's share of the lantern, by
//   the area's id in world/layout.json; src/world/look.ts takes 0 or more). The lantern is out there, and
//   nothing else of the room is changed: the room's own soft light stays as built.
// - `flat`: the stone of the log run's walls has no made relief (the three depths the look bends its normals
//   by: `reliefM` of its row in `surfaces.byName`, `wearDeepM` in `surfaces.coursesByName`, `pitDeepM` in
//   `surfaces.pitsByName`, each 0). Its colours, its stains and every light stay: the lantern lights its faces
//   flat. It is the control of the test's third measure.
// - `flat-out`: both at once. The view of the light with the group lantern alone holds, on the wet stone, a
//   faint mirror of the room's lit mist that is of no group; the same frame with the lantern out is that mirror
//   alone, and the test takes it off, in the build as it ships and in the control alike.
//
// The page, the engine, the config and every other number of the look are the shipped ones. Nothing here
// ships: `npm run build` never holds it.
import { mergeConfig, type Plugin } from 'vite';
import shipped from '../../../vite.config.ts';

/** The area of world/layout.json the lantern is put out in: the log run. */
export const DARK_AREA = '5';
/** The surface of the look file the log run's walls wear (public/models/boardwalk/logrun.models.json). */
export const WALL_SURFACE = 'log-run-wall-stone';
/** The builds this file makes. */
export const BUILDS = ['out', 'flat', 'flat-out'] as const;

/** The module the shipped build hands the world and the look file to the page in (vite.config.ts, showcaseWorld). */
const WORLD = '\0virtual:showcase-world';
const HEAD = 'export const lookFile = ';
/** The look file takes no number without its note (src/world/look.ts): the note of the one number the build `out` sets. */
const OUT_NOTE = 'The test build of tests/world/dark-bay-page alone: the carried light burns 0 times in the log run, so that the dark bay is drawn with the lantern out. No build that ships holds this row.';

type Look = { inside?: Record<string, unknown>; surfaces?: Record<string, Record<string, Record<string, unknown>>> };

function changed(look: Look, build: string): void {
  if (build === 'out' || build === 'flat-out') {
    if (look.inside === undefined || look.inside === null || typeof look.inside !== 'object') throw new Error('The look file has no `inside`: the lantern cannot be put out for the dark bay\'s test.');
    look.inside.lanternTimesByArea = { ...((look.inside.lanternTimesByArea as object | undefined) ?? {}), [DARK_AREA]: { times: 0, timesNote: OUT_NOTE } };
  }
  if (build === 'out') return;
  for (const [table, key] of [['byName', 'reliefM'], ['coursesByName', 'wearDeepM'], ['pitsByName', 'pitDeepM']]) {
    const row = look.surfaces?.[table]?.[WALL_SURFACE];
    if (row === undefined || typeof row[key] !== 'number') throw new Error(`The look file has no number \`${key}\` for ${WALL_SURFACE} in surfaces.${table}: the wall's relief cannot be laid flat for the dark bay's test.`);
    row[key] = 0;
  }
}

function darkBay(): Plugin {
  const build = process.env.DARK_BAY_BUILD ?? 'out';
  if (!(BUILDS as readonly string[]).includes(build)) throw new Error(`DARK_BAY_BUILD reads "${build}": the dark bay's test makes the builds ${BUILDS.join(', ')} alone.`);
  return {
    name: `dark-bay-${build}`,
    transform(code, id) {
      if (id !== WORLD) return null;
      const lines = code.split('\n');
      const at = lines.findIndex((line) => line.startsWith(HEAD));
      if (at < 0 || !lines[at].endsWith(';')) throw new Error('The module of the world has no line of the look file: the dark bay\'s test cannot make its build.');
      const look = JSON.parse(lines[at].slice(HEAD.length, -1)) as Look;
      if (look === null || typeof look !== 'object') throw new Error('The look file of the module of the world is no table: the dark bay\'s test cannot make its build.');
      changed(look, build);
      lines[at] = `${HEAD}${JSON.stringify(look)};`;
      return { code: lines.join('\n'), map: null };
    },
  };
}

export default mergeConfig(shipped, { plugins: [darkBay()] });
