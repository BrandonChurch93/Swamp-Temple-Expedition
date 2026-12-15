// The builds of the site for the boardwalk's test of the carried light (tests/world/boardwalk-light.test.mjs):
// the site as it ships, but for one number of the look file in each, set in the build's own memory and written nowhere,
// and for two sheets, written flat into the build's own site folder and nowhere else. Which build is made is
// said by the word BOARDWALK_LIGHT_BUILD of the build's surroundings:
//
// - `out` (and where no word is given): the group lantern burns with the strength 0
//   (`lightGroups.lantern.strength` of config/look.json; src/world/look.ts takes every number with its note). The
//   carried light is out, outside and inside alike, and nothing else of the look is changed. The lead's mail DB-8
//   of Dec 14, 2026, row 13, allows it in the test's own build alone.
// - `flat`: the two normal sheets of the boardwalk's wood and bark (`FLAT_SHEETS`, below) are written again in the
//   built site as flat sheets of their own size: every pixel (128, 128, 255), the normal that bends nothing. The
//   files under public/ are not touched: the sheets are written after the build has copied them into its site,
//   which stands under out/work and never in dist. Their colour sheets, their height sheets and every light stay:
//   the lantern lights the faces flat. It is the control of the test's third measure.
// - `flat-out`: both at once. The view of the light with the group lantern alone holds light that is not the
//   lantern's on the surface; the same frame with the lantern out is that light alone, and the test takes it
//   off, in the build as it ships and in the control alike.
// - `clear`: the air near the carried light turns none of it toward the eye (`lightGroups.lantern.fogScatter` 0,
//   with its note). The lantern burns as it ships and lights every face as it ships; the glow the fog's pass adds
//   along the eye's way (src/world/outside.ts) is gone, so the view of the light with the group lantern alone
//   holds the lantern's light on the faces themselves. The lead's mail DB-10 of Dec 14, 2026, row 2, allows it in
//   the test's own build alone: the measures that are ratios of light are held on it, and the same numbers on the
//   site as it ships are printed beside them.
// - `flat-clear`: the two sheets laid flat and the air clear, both at once: the control of the third measure on
//   the reading that is held.
//
// The page, the engine, the config and every other number of the look are the shipped ones. Nothing here
// ships: `npm run build` never holds it.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { deflateSync } from 'node:zlib';
import { mergeConfig, type Plugin } from 'vite';
import shipped from '../../../vite.config.ts';

/** The group of the look file whose strength is set to 0: the carried light. */
export const OUT_GROUP = 'lantern';
/** The sheets laid flat, as paths under the built site: the normal sheets the boardwalk's table (public/models/boardwalk/models.json) names for its plank wood and its bark. */
export const FLAT_SHEETS = ['models/boardwalk/dock-and-boardwalk-wood.normal.png', 'models/boardwalk/swamp-trunk-bark.normal.png'] as const;
/** The builds this file makes. */
export const BUILDS = ['out', 'flat', 'flat-out', 'clear', 'flat-clear'] as const;

/** The module the shipped build hands the world and the look file to the page in (vite.config.ts, showcaseWorld). */
const WORLD = '\0virtual:showcase-world';
const HEAD = 'export const lookFile = ';
/** The look file takes no number without its note (src/world/look.ts): the note of the one number the build `out` sets. */
const OUT_NOTE = 'The test build of tests/world/boardwalk-light-page alone: the group lantern burns with the strength 0, so that the boardwalk is drawn with the carried light out. No build that ships holds this row.';

/** The note of the one number the builds `clear` and `flat-clear` set. */
const CLEAR_NOTE = 'The test build of tests/world/boardwalk-light-page alone: the fog near the carried light turns none of it toward the eye (fogScatter 0), so that the view of the light holds the lantern\'s light on the surfaces and no glow of the air. No build that ships holds this row.';

type Look = { lightGroups?: Record<string, Record<string, unknown>> };

function clearAir(look: Look): void {
  const group = look.lightGroups?.[OUT_GROUP];
  if (group === undefined || group === null || typeof group.fogScatter !== 'number') throw new Error(`The look file has no number \`lightGroups.${OUT_GROUP}.fogScatter\`: the glow of the air cannot be taken off for the boardwalk's test.`);
  group.fogScatter = 0;
  group.fogScatterNote = CLEAR_NOTE;
}

function putOut(look: Look): void {
  const group = look.lightGroups?.[OUT_GROUP];
  if (group === undefined || group === null || typeof group.strength !== 'number') throw new Error(`The look file has no number \`lightGroups.${OUT_GROUP}.strength\`: the lantern cannot be put out for the boardwalk's test.`);
  group.strength = 0;
  group.strengthNote = OUT_NOTE;
}

/** The sum a PNG closes each of its pieces with (CRC-32). */
function sumOf(bytes: Buffer): number {
  let sum = 0xffffffff;
  for (const byte of bytes) {
    sum ^= byte;
    for (let k = 0; k < 8; k += 1) sum = sum & 1 ? (sum >>> 1) ^ 0xedb88320 : sum >>> 1;
  }
  return (sum ^ 0xffffffff) >>> 0;
}

/** A PNG of one colour, three bytes a pixel, of the width and height given. */
export function flatPng(width: number, height: number, rgb: readonly [number, number, number]): Buffer {
  const piece = (name: string, data: Buffer): Buffer => {
    const out = Buffer.alloc(12 + data.length);
    out.writeUInt32BE(data.length, 0);
    out.write(name, 4, 'latin1');
    data.copy(out, 8);
    out.writeUInt32BE(sumOf(out.subarray(4, 8 + data.length)), 8 + data.length);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 2, 0, 0, 0], 8);
  const row = Buffer.alloc(1 + 3 * width);
  for (let x = 0; x < width; x += 1) row.set(rgb, 1 + 3 * x);
  const rows = Buffer.alloc(row.length * height);
  for (let y = 0; y < height; y += 1) row.copy(rows, y * row.length);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), piece('IHDR', head), piece('IDAT', deflateSync(rows)), piece('IEND', Buffer.alloc(0))]);
}

function boardwalkLight(): Plugin {
  const build = process.env.BOARDWALK_LIGHT_BUILD ?? 'out';
  if (!(BUILDS as readonly string[]).includes(build)) throw new Error(`BOARDWALK_LIGHT_BUILD reads "${build}": the boardwalk's test of the carried light makes the builds ${BUILDS.join(', ')} alone.`);
  let site: string | null = null;
  let shippedDir: string | null = null;
  return {
    name: `boardwalk-light-${build}`,
    apply: 'build',
    configResolved(config) {
      site = resolve(config.root, config.build.outDir);
      shippedDir = resolve(config.root, 'dist');
    },
    transform(code, id) {
      if (id !== WORLD || build === 'flat') return null;
      const lines = code.split('\n');
      const at = lines.findIndex((line) => line.startsWith(HEAD));
      if (at < 0 || !lines[at].endsWith(';')) throw new Error('The module of the world has no line of the look file: the boardwalk\'s test cannot make its build.');
      const look = JSON.parse(lines[at].slice(HEAD.length, -1)) as Look;
      if (look === null || typeof look !== 'object') throw new Error('The look file of the module of the world is no table: the boardwalk\'s test cannot make its build.');
      if (build.endsWith('clear')) clearAir(look); else putOut(look);
      lines[at] = `${HEAD}${JSON.stringify(look)};`;
      return { code: lines.join('\n'), map: null };
    },
    // After the build has copied the public folder into its site: the two sheets are written flat there, and there alone.
    writeBundle() {
      if (!build.startsWith('flat')) return;
      if (site === null || shippedDir === null) throw new Error('The build did not say where its site is written: no sheet is laid flat.');
      if (site === shippedDir || site.startsWith(shippedDir + sep)) throw new Error('The boardwalk\'s test never writes into dist: no sheet is laid flat there.');
      for (const sheet of FLAT_SHEETS) {
        const file = resolve(site, ...sheet.split('/'));
        const was = readFileSync(file);
        if (was.readUInt32BE(0) !== 0x89504e47 || was.toString('latin1', 12, 16) !== 'IHDR') throw new Error(`${sheet} of the built site is no PNG: it cannot be laid flat.`);
        writeFileSync(file, flatPng(was.readUInt32BE(16), was.readUInt32BE(20), [128, 128, 255]));
      }
    },
  };
}

export default mergeConfig(shipped, { plugins: [boardwalkLight()] });
