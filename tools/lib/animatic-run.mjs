// The disk side of `npm run animatic` that its tests share with it: the serif font of the machine and
// the drawing of plain letters as a mask. ffmpeg draws the letters; nothing here opens a picture.
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';

/** Serif fonts looked for on the machine, in this order. None is downloaded. */
export const SERIFS = ['Linux Libertine O', 'Libertinus Serif', 'EB Garamond', 'Liberation Serif', 'DejaVu Serif', 'FreeSerif', 'Georgia', 'Times New Roman'];

/** The serif font the tool uses: the file `--font` names, or the first of SERIFS that fc-list has. Throws with the reason when there is none. */
export function findSerif(fontFlag = undefined) {
  if (typeof fontFlag === 'string') {
    if (!existsSync(fontFlag)) throw new Error(`--font ${fontFlag}: no such file`);
    return { family: null, style: null, file: fontFlag, chosenBy: '--font' };
  }
  let rows;
  try { rows = execFileSync('fc-list', ['--format', '%{family}\t%{style}\t%{file}\n'], { encoding: 'utf8' }).split('\n').filter(Boolean).map((l) => l.split('\t')); } catch { throw new Error('fc-list did not run, so no font of the machine can be named. Give one with --font <file>.'); }
  const plain = rows.filter(([, style]) => /(^|,)(Regular|Book|Roman)(,|$)/i.test(style ?? ''));
  for (const want of SERIFS) {
    const hit = plain.find(([family]) => family.split(',').includes(want));
    if (hit) return { family: want, style: hit[1], file: hit[2], chosenBy: 'the first of the tool\'s list that fc-list has' };
  }
  const any = plain.find(([family]) => /serif/i.test(family) && !/sans/i.test(family));
  if (any) return { family: any[0], style: any[1], file: any[2], chosenBy: 'the first serif family fc-list has' };
  throw new Error('no serif font is on this machine (fc-list). None is downloaded. Give one with --font <file>.');
}

const esc = (p) => p.replace(/\\/g, '\\\\').replace(/:/g, '\\:').replace(/'/g, "\\'");

/**
 * One line of plain letters as a mask of one channel, `width` by `height`: 0 where there is no letter.
 * `x` is where the line starts and `baseline` the row its letters stand on. `textFile` is a file the
 * words are written to for ffmpeg, in a folder git ignores.
 */
export function lineMask({ text, fontFile, letterSize, width, height, x, baseline, textFile }) {
  writeFileSync(textFile, text);
  const draw = `drawtext=fontfile='${esc(fontFile)}':textfile='${esc(textFile)}':fontcolor=white:fontsize=${letterSize}:x=${x}:y=${baseline}-ascent`;
  const rgb = execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', `color=c=black:s=${width}x${height}:r=1`, '-vf', draw, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: width * height * 3 + 1024 });
  const mask = new Uint8Array(width * height);
  for (let p = 0; p < mask.length; p += 1) mask[p] = rgb[p * 3];
  return mask;
}
