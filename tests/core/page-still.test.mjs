// The still of the visitor's first view, as the repo holds it (kit/02-SUBJECT.md, The page: "First view: a still of
// the landing, as a frame of the world itself"; the lead's words SP-7 and SP-11 of Dec 14, 2026). A working still:
// the config's own row says so. It is checked here by code alone and no picture is opened to judge it: its bytes,
// its width and height, and that it is not one flat value. Whether it is a good picture is a checker's word, later.
//
// What is held:
//   - the file the config names (`page.still`) stands under the public folder, a PNG of the size the tool asks
//     for, and is the very file the config's note names by its sha256;
//   - it is not one flat value: among its points, many values, and no one value over a tenth of them;
//   - the config's note says that it is a working still, made again when the landing has passed its bar, and that
//     the format is chosen again when the still is made for good; the README names the one command;
//   - the command (tools/page-still.mjs) asks the repository's own still tool for the landing's view at the film
//     tier and puts what that tool wrote, byte for byte, at the path the config names; it takes no flag;
//   - the build writes the path into the page's own markup (src/build/page-still.ts, markupWithStill), so the
//     built page asks for the still as its markup is read; index.html as written holds no address.
//   - what the still's path may hold is one rule (src/build/still-path.mjs, the lead's word SP-24, point 3), used
//     by the build and by the tool: a path with a quote sign, a space or any sign but letters, digits, the
//     underscore, the hyphen, the dot and the slash ends the build with a plain error that names the key.
// No browser and no built site here: the built page and the windows are held by tests/core/first-view-page.test.mjs.
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';
import { decodePng, encodePng, pngSize } from '../../tools/lib/png.mjs';
import { DRAWN_TO, PAGE_STILL, PUBLIC, pathOfStill, runPageStill } from '../../tools/page-still.mjs';
import { FLAGS } from '../../tools/still.mjs';
import { STILL_IMG_ID, markupWithStill, stillOf } from '../../src/build/page-still.ts';
import { STILL_PATH, STILL_PATH_WORDS, mayBeStillPath } from '../../src/build/still-path.mjs';
import { FIRST_VIEW_IDS } from '../../src/capture/first-view.ts';
import { PUBLIC_DIR } from '../../src/core/public-dir.ts';

const CONFIG = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));
const stands = (path) => existsSync(rootPath(PUBLIC_DIR, ...path.split('/')));
/** Every how-many-th point of the picture is read, across and down: 240 by 135 points of a picture of 1920 by 1080. */
const EVERY = 8;
/** How many values the points read must show at the least. MEASURED Dec 14, 2026, on the working still: 12,562 of 32,400. */
const VALUES_AT_LEAST = 1000;
/** The part of the points read that one value may hold at the most. MEASURED on the working still: 99 of 32,400. */
const ONE_VALUE_AT_MOST = 0.1;

/** What a picture's points say, by code: how many were read, how many values they show, how many the commonest holds, the darkest and the lightest. */
function pointsOf(bytes) {
  const { width, height, channels, data } = decodePng(bytes);
  const values = new Map();
  let read = 0; let darkest = 255; let lightest = 0;
  for (let y = 0; y < height; y += EVERY) {
    for (let x = 0; x < width; x += EVERY) {
      const at = (y * width + x) * channels;
      const value = (data[at] << 16) | (data[at + 1] << 8) | data[at + 2];
      values.set(value, (values.get(value) ?? 0) + 1);
      const light = Math.round(0.2126 * data[at] + 0.7152 * data[at + 1] + 0.0722 * data[at + 2]);
      darkest = Math.min(darkest, light); lightest = Math.max(lightest, light);
      read += 1;
    }
  }
  return { read, values: values.size, commonest: Math.max(...values.values()), darkest, lightest };
}

describe('the still of the first view, as the file the repo holds', () => {
  const still = CONFIG.page.still;
  const bytes = readFileSync(rootPath(PUBLIC_DIR, ...still.split('/')));

  it('stands under the public folder at the path the config names, a PNG of 1920 by 1080 as the tool asks for it, and the folder beside it holds nothing else', () => {
    expect(stillOf(CONFIG, stands)).toBe(still);
    expect(pathOfStill(CONFIG)).toBe(still);
    expect(PUBLIC).toBe(PUBLIC_DIR);
    const size = pngSize(bytes);
    expect([size.width, size.height]).toEqual([PAGE_STILL.width, PAGE_STILL.height]);
    expect([PAGE_STILL.width, PAGE_STILL.height]).toEqual([1920, 1080]);
    // More than its own first rows, and less than its points written plain, three bytes each: a packed picture.
    expect(bytes.length).toBeGreaterThan(33);
    expect(bytes.length).toBeLessThan(size.width * size.height * 3);
    expect(readdirSync(rootPath(PUBLIC_DIR, ...still.split('/').slice(0, -1)))).toEqual([still.split('/').at(-1)]);
  });

  it('is the very file the config\'s note names: its sha256 stands in the note, with the commit it was drawn at', () => {
    const note = CONFIG.page.stillNote;
    expect(note).toContain(`its sha256 is ${createHash('sha256').update(bytes).digest('hex')} `);
    expect(note).toMatch(/at commit [0-9a-f]{40};/);
  });

  it('is not one flat value: its points show many values, no one value holds more than a tenth of them, and its darkest is not its lightest', () => {
    const points = pointsOf(bytes);
    expect(points.read).toBe((PAGE_STILL.width / EVERY) * (PAGE_STILL.height / EVERY));
    expect(points.values, `${points.values} values among ${points.read} points`).toBeGreaterThanOrEqual(VALUES_AT_LEAST);
    expect(points.commonest / points.read, `the commonest value holds ${points.commonest} of ${points.read} points`).toBeLessThanOrEqual(ONE_VALUE_AT_MOST);
    expect(points.lightest).toBeGreaterThan(points.darkest);
  });

  it('the check refuses a flat picture of the same size, and one that is flat but for a corner', () => {
    const flat = pointsOf(encodePng(PAGE_STILL.width, PAGE_STILL.height, () => [29, 27, 22, 255]));
    expect([flat.values, flat.commonest / flat.read, flat.lightest > flat.darkest]).toEqual([1, 1, false]);
    const corner = pointsOf(encodePng(PAGE_STILL.width, PAGE_STILL.height, (x, y) => (x < 64 && y < 64 ? [x * 3, y * 3, x + y, 255] : [29, 27, 22, 255])));
    expect(corner.values).toBeLessThan(VALUES_AT_LEAST);
    expect(corner.commonest / corner.read).toBeGreaterThan(ONE_VALUE_AT_MOST);
  }, 60000);

  it('the config\'s note says what it is: a working still, made again when the landing has passed its bar, its format chosen again when it is made for good; and the README names the one command', () => {
    const note = CONFIG.page.stillNote;
    expect(note.startsWith('A working still')).toBe(true);
    expect(note).toContain('It is made again when the landing has passed its quality bar');
    expect(note).toContain('the format is chosen again when the still is made for good');
    expect(note).toContain(`${PAGE_STILL.width} by ${PAGE_STILL.height}`);
    expect(note).toContain(`views.${PAGE_STILL.view}`);
    expect(note).toContain('`npm run pagestill`');
    expect(Object.hasOwn(CONFIG.views, PAGE_STILL.view), 'the view the tool names is a view of the config').toBe(true);
    expect(JSON.parse(readFileSync(rootPath('package.json'), 'utf8')).scripts.pagestill).toBe('node tools/page-still.mjs');
    const rows = readFileSync(rootPath('README.md'), 'utf8').split('\n').filter((row) => row.startsWith('| `npm run pagestill`'));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toContain('`page.still`');
  });
});

describe('npm run pagestill, with a made drawing in place of the still tool', () => {
  const folders = [];
  const folder = () => { const made = mkdtempSync(join(tmpdir(), 'page-still-')); folders.push(made); return made; };
  afterAll(() => { for (const made of folders) rmSync(made, { recursive: true, force: true }); });
  /** A still tool that draws nothing: it notes what it was asked and writes a small made PNG of the size it is told. */
  const madeDraw = (dir, asked, size = PAGE_STILL) => async (flags) => {
    asked.push(flags);
    const file = join(dir, 'drawn.png');
    writeFileSync(file, encodePng(size.width, size.height, (x, y) => [x & 255, y & 255, (x ^ y) & 255, 255]));
    return { file, record: { code: { commit: 'a made commit' } } };
  };

  it('asks the still tool for the landing\'s view of the world at the film tier, 1920 by 1080, by flags that tool knows, and puts what it wrote, byte for byte, at the path the config names under the public folder', async () => {
    const dir = folder(); const publicDir = folder(); const asked = []; const said = [];
    const made = await runPageStill({ config: CONFIG, draw: madeDraw(dir, asked), publicDir, say: (line) => said.push(line) });
    expect(asked).toEqual([{ scene: 'world', view: 'landing.test', tier: 'film', width: '1920', height: '1080', out: DRAWN_TO }]);
    expect(Object.keys(asked[0]).filter((flag) => !FLAGS.includes(flag))).toEqual([]);
    expect(DRAWN_TO.startsWith('out/work/')).toBe(true);
    expect(made.file).toBe(join(publicDir, ...CONFIG.page.still.split('/')));
    expect(readFileSync(made.file).equals(readFileSync(join(dir, 'drawn.png')))).toBe(true);
    expect([made.bytes, made.width, made.height]).toEqual([statSync(made.file).size, 1920, 1080]);
    expect(said[0]).toBe(`pagestill: public/${CONFIG.page.still}, ${made.bytes} bytes, 1920 by 1080, sha256 ${made.sha256}`);
    expect(said.join('\n')).toContain('a made commit');
  }, 60000);

  it('takes no flag: with one, nothing is drawn and nothing is put', async () => {
    const dir = folder(); const publicDir = folder(); const asked = [];
    await expect(runPageStill({ flags: { width: '640' }, config: CONFIG, draw: madeDraw(dir, asked), publicDir, say: () => undefined })).rejects.toThrow(/takes no flag, and was given --width/);
    expect([asked, readdirSync(publicDir)]).toEqual([[], []]);
  });

  it('draws nothing where the config names no still, or anything but a plain path to a PNG under the public folder', async () => {
    const dir = folder(); const publicDir = folder(); const asked = [];
    for (const page of [undefined, {}, { still: null }, { still: '' }, { still: 7 }]) {
      await expect(runPageStill({ config: { page }, draw: madeDraw(dir, asked), publicDir, say: () => undefined }), JSON.stringify(page)).rejects.toThrow(/names no still/);
    }
    for (const still of ['../a.png', '/a.png', 'a/../b.png', './a.png', 'a.webp', 'https://example.org/a.png', 'a.png?x=1']) {
      await expect(runPageStill({ config: { page: { still } }, draw: madeDraw(dir, asked), publicDir, say: () => undefined }), still).rejects.toThrow(/is not a plain path to a PNG/);
    }
    expect([asked, readdirSync(publicDir)]).toEqual([[], []]);
  });

  it('puts nothing where the still tool wrote no still, another size, or a file that is no PNG', async () => {
    const dir = folder(); const publicDir = folder(); const asked = [];
    await expect(runPageStill({ config: CONFIG, draw: async () => null, publicDir, say: () => undefined })).rejects.toThrow(/wrote no still/);
    await expect(runPageStill({ config: CONFIG, draw: madeDraw(dir, asked, { width: 64, height: 36 }), publicDir, say: () => undefined })).rejects.toThrow(/wrote 64 by 36, and 1920 by 1080 was asked/);
    const words = join(dir, 'words.png');
    writeFileSync(words, 'no picture');
    await expect(runPageStill({ config: CONFIG, draw: async () => ({ file: words }), publicDir, say: () => undefined })).rejects.toThrow(/is no PNG/);
    expect(readdirSync(publicDir)).toEqual([]);
  });
});

describe('the still in the page\'s own markup, written by the build', () => {
  const html = readFileSync(rootPath('index.html'), 'utf8');
  const still = CONFIG.page.still;

  it('index.html as written holds the one img with no address; the build\'s step writes the config\'s path into it, with the dot and slash of the site\'s own addresses, and moves nothing else', () => {
    const img = `<img id="${STILL_IMG_ID}" hidden alt="" />`;
    expect(STILL_IMG_ID).toBe(FIRST_VIEW_IDS.still);
    expect(html.split(img)).toHaveLength(2);
    expect(html).not.toMatch(/<img\b[^>]*\ssrc=/);
    const built = markupWithStill(html, still);
    const withAddress = `<img id="${STILL_IMG_ID}" hidden alt="" src="./${still}" />`;
    expect(built).toBe(html.replace(img, withAddress));
    expect(built.match(/<img\b/g)).toHaveLength(1);
    // The img stays hidden in the markup: the page's own script shows it, with its alt text, when the first view stands.
    expect(withAddress).toContain(' hidden ');
  });

  it('leaves the markup as it is where the config names no still', () => {
    expect(markupWithStill(html, null)).toBe(html);
    expect(markupWithStill('', null)).toBe('');
  });

  it('fails loudly, and so fails the build, where the markup holds no such img, two of them, or one with an address of its own', () => {
    expect(() => markupWithStill('<body></body>', still)).toThrow(/holds 0 img of the id "firstStill"/);
    expect(() => markupWithStill(html.replace('</body>', `<img id="${STILL_IMG_ID}" /></body>`), still)).toThrow(/holds 2 img of the id "firstStill"/);
    expect(() => markupWithStill(`<img id="${STILL_IMG_ID}" src="a.png" />`, still)).toThrow(/an address of its own/);
  });

  it('a path with signs a replacement reads is written as it stands', () => {
    expect(markupWithStill(`<img id="${STILL_IMG_ID}" hidden alt="" />`, 'page/a$&b$1.png')).toBe(`<img id="${STILL_IMG_ID}" hidden alt="" src="./page/a$&b$1.png" />`);
  });

  // The lead's word SP-19 of Dec 14, 2026, ruling (A), after tests/core/site.test.mjs row 111 read red on a step that failed every page.
  it('the step itself, as vite.config.ts holds it: handed the repository\'s own index.html by its path it writes the address in, and fails loudly on a markup with no such img; handed any other page, the decoder site\'s of the tests among them, it leaves the markup as it is', async () => {
    const shipped = (await import('../../vite.config.ts')).default;
    const steps = shipped.plugins.flat().filter((plugin) => plugin && plugin.name === 'showcase-still-in-markup');
    expect(steps).toHaveLength(1);
    const step = (markup, filename) => steps[0].transformIndexHtml(markup, { filename, path: '/index.html' });
    const own = rootPath('index.html');
    expect(step(html, own)).toBe(markupWithStill(html, still));
    expect(step(html, own)).toContain(`<img id="${STILL_IMG_ID}" hidden alt="" src="./${still}" />`);
    expect(() => step('<body></body>', own)).toThrow(/holds 0 img of the id "firstStill"/);
    const decoder = rootPath('tests', 'core', 'decoder-site', 'index.html');
    const itsMarkup = readFileSync(decoder, 'utf8');
    expect(itsMarkup).not.toContain(STILL_IMG_ID);
    expect(step(itsMarkup, decoder)).toBe(itsMarkup);
    // Another page is left as it is whatever it holds: a copy of the repository's own markup at another path, too.
    expect(step(html, decoder)).toBe(html);
    expect(step('<body></body>', join(tmpdir(), 'index.html'))).toBe('<body></body>');
  });

  it('is a step of the build (vite.config.ts), which checks the path as the page\'s facts check it: a file that is not there fails the build', () => {
    const config = readFileSync(rootPath('vite.config.ts'), 'utf8');
    expect(config).toContain('return markupWithStill(html, stillOf(readRawConfig(root), (path) => existsSync(resolve(root, PUBLIC_DIR, path))));');
    expect(config).toMatch(/plugins: \[[^\]]*\bstillInMarkup\(\)/);
    expect(() => markupWithStill(html, stillOf({ page: { still: 'page/nowhere.png' } }, stands))).toThrow(/no such file stands under the public folder/);
  });
});

describe('the one rule for what the still\'s path may hold (src/build/still-path.mjs), used by the build and by the tool', () => {
  const html = readFileSync(rootPath('index.html'), 'utf8');
  const KEY = '`page.still`';
  /** Paths the rule takes. */
  const TAKEN = ['landing.png', 'page/landing.png', 'page/first-view/landing_1920.png', 'a-b/c.d.e.png', 'A/B9.png', '-a/_b.png'];
  /** Paths the rule refuses, each for one sign or one form. */
  const REFUSED = [
    'page/a".png', 'page/a\'.png', 'page/a`b.png', 'page/a b.png', ' page/a.png', 'page/a.png ', 'page/a\nb.png', 'page/a\tb.png',
    'page/a<b.png', 'page/a>b.png', 'page/a&b.png', 'page/a$b.png', 'page/a%22b.png', 'page/a;b.png', 'page/a=b.png', 'page/a,b.png',
    'page/a(b).png', 'page/a+b.png', 'page/a@b.png', 'page/a~b.png', 'page/a*b.png', 'page/a|b.png', 'page/a:b.png', 'page/\u00e9.png',
    'page//a.png', 'page/a.png/', '/page/a.png', 'page/.a.png', '.page/a.png', 'page/../a.png', 'page/./a.png', 'page\\a.png',
    'page/a.png?x=1', 'page/a.png#x', 'https://example.org/a.png',
  ];
  /** What a call says where it throws; null where it does not. */
  const saidBy = (call) => { try { call(); return null; } catch (e) { return e.message; } };

  it('takes parts of letters, digits, the underscore, the hyphen and the dot, joined by single slashes, no part beginning with a dot; and nothing else', () => {
    expect(TAKEN.filter((path) => !mayBeStillPath(path))).toEqual([]);
    expect(REFUSED.filter((path) => mayBeStillPath(path))).toEqual([]);
    expect(['', undefined, null, 7, ['page/a.png'], { path: 'page/a.png' }].filter((path) => mayBeStillPath(path))).toEqual([]);
    expect(mayBeStillPath(CONFIG.page.still)).toBe(true);
    expect(STILL_PATH.flags).toBe('');
  });

  it('the build ends with a plain error that names the key on a path the rule refuses, even where such a file stands; nothing is written into the markup', () => {
    for (const still of REFUSED) {
      const said = saidBy(() => markupWithStill(html, stillOf({ page: { still } }, () => true)));
      expect([said?.includes(KEY), said?.includes(`("${still}") is not a path under the public folder`), said?.includes(STILL_PATH_WORDS)], JSON.stringify(still)).toEqual([true, true, true]);
    }
  });

  it('the build writes a path the rule takes between its two quote signs, and the img is whole after it', () => {
    for (const still of TAKEN) {
      const built = markupWithStill(html, stillOf({ page: { still } }, () => true));
      const imgs = built.match(/<img\b[^>]*>/g);
      expect(imgs, still).toEqual([`<img id="${STILL_IMG_ID}" hidden alt="" src="./${still}" />`]);
      expect(imgs[0]).toMatch(/^<img id="firstStill" hidden alt="" src="\.\/[A-Za-z0-9_.\/-]+" \/>$/);
    }
  });

  it('the tool refuses the same paths, and asks one thing more: the path ends in .png, since a PNG is what it writes', () => {
    for (const still of REFUSED) expect(saidBy(() => pathOfStill({ page: { still } })), JSON.stringify(still)).toContain(`page.still ("${still}") is not a plain path to a PNG under the public folder`);
    for (const still of TAKEN) expect(pathOfStill({ page: { still } })).toBe(still);
    for (const still of ['page/landing.webp', 'page/landing', 'page/landing.png.txt']) {
      expect([mayBeStillPath(still), stillOf({ page: { still } }, () => true)], still).toEqual([true, still]);
      const said = saidBy(() => pathOfStill({ page: { still } }));
      expect([said?.includes('is not a plain path to a PNG'), said?.includes(STILL_PATH_WORDS)], still).toEqual([true, true]);
    }
  });

  it('one list of paths, handed to both the build and the tool: both refuse the same ones, and those are the ones the rule refuses (the lead\'s word SP-25 point 2 b)', () => {
    // Every path of the list ends in .png where the rule could take it, so the one thing more the tool asks
    // plays no part here: what is left is the rule alone, and a copy of it that drifts in either shows.
    const signs = Array.from({ length: 0x180 }, (_, code) => String.fromCharCode(code));
    const LIST = [...new Set([...TAKEN, ...REFUSED, ...signs.flatMap((sign) => [`page/a${sign}b.png`, `${sign}a.png`, `page/${sign}a.png`, `page/a${sign}/b.png`, `page/a.${sign}.png`])])];
    const refusedByBuild = LIST.filter((still) => saidBy(() => stillOf({ page: { still } }, () => true)) !== null);
    const refusedByTool = LIST.filter((still) => saidBy(() => pathOfStill({ page: { still } })) !== null);
    expect(refusedByTool).toEqual(refusedByBuild);
    expect(refusedByBuild).toEqual(LIST.filter((still) => !mayBeStillPath(still)));
    // The list is not empty on either side, and what each takes it hands back as it stands.
    const taken = LIST.filter((still) => !refusedByBuild.includes(still));
    expect([LIST.length > 1500, refusedByBuild.length > 1000, taken.length > 200]).toEqual([true, true, true]);
    expect(REFUSED.filter((still) => !refusedByBuild.includes(still) || !refusedByTool.includes(still))).toEqual([]);
    expect(TAKEN.filter((still) => !taken.includes(still))).toEqual([]);
    for (const still of taken) expect([stillOf({ page: { still } }, () => true), pathOfStill({ page: { still } })], JSON.stringify(still)).toEqual([still, still]);
  });

  it('stands in one place: the build and the tool both take it from src/build/still-path.mjs, and neither holds a pattern of its own for the path', () => {
    const build = readFileSync(rootPath('src', 'build', 'page-still.ts'), 'utf8');
    const tool = readFileSync(rootPath('tools', 'page-still.mjs'), 'utf8');
    expect(build).toContain('import { STILL_PATH_WORDS, mayBeStillPath } from \'./still-path.mjs\';');
    expect(tool).toContain('import { STILL_PATH_WORDS, mayBeStillPath } from \'../src/build/still-path.mjs\';');
    expect([build.split('!mayBeStillPath(still)').length - 1, tool.split('!mayBeStillPath(still)').length - 1]).toEqual([1, 1]);
    expect([build.split('.test(still)').length - 1, tool.split('.test(still)').length - 1]).toEqual([0, 0]);
    expect(readFileSync(rootPath('src', 'build', 'still-path.mjs'), 'utf8')).not.toMatch(/^import /m);
  });

  it('refuses a part that ends in a dot and a part that is hyphens alone, wherever it stands in the path; a dot inside a part and a hyphen beside another sign are taken as before (the reader\'s note, the lead\'s word SP-30 point 7)', () => {
    const CLOSING_DOT = ['a.', 'page/a.', 'page./a.png', 'page/a..', 'a/b./c.png', 'page/a.png.', 'page/first.view./a.png'];
    const HYPHENS_ALONE = ['-', '--', '---', 'page/-', 'page/---', '-/a.png', '--/a.png', 'page/-/a.png', 'page/--/a.png'];
    const STILL_TAKEN = ['a', '_', '-_', '_-', 'a-', '-a', '--a.png', 'a--b/c.png', 'a-/b.png', 'page/a-.png', 'page/a.b.png', 'page/a..b.png', 'page/a.-.png', '-.a'];
    expect([...CLOSING_DOT, ...HYPHENS_ALONE].filter((path) => mayBeStillPath(path))).toEqual([]);
    expect(STILL_TAKEN.filter((path) => !mayBeStillPath(path))).toEqual([]);
    expect(TAKEN.filter((path) => !mayBeStillPath(path))).toEqual([]);
    // The build and the tool refuse them by the same rule, each in its own words, and both say the rule.
    for (const still of [...CLOSING_DOT, ...HYPHENS_ALONE]) {
      const build = saidBy(() => stillOf({ page: { still } }, () => true));
      const tool = saidBy(() => pathOfStill({ page: { still } }));
      expect([build?.includes(`("${still}") is not a path under the public folder`), build?.includes(STILL_PATH_WORDS), tool?.includes(`page.still ("${still}") is not a plain path to a PNG under the public folder`), tool?.includes(STILL_PATH_WORDS)], still).toEqual([true, true, true, true]);
    }
    for (const still of STILL_TAKEN) expect(stillOf({ page: { still } }, () => true), still).toBe(still);
    // The words of the rule name both.
    expect(STILL_PATH_WORDS).toContain('no part begins or ends with a dot');
    expect(STILL_PATH_WORDS).toContain('no part is hyphens alone');
    // Every part is held alike: a form that is refused as the whole path is refused as the first, a middle and the last part.
    for (const part of ['a.', '-', '--', '.a', 'a..']) {
      expect([part, `${part}/b.png`, `a/${part}/b.png`, `a/${part}`].filter((path) => mayBeStillPath(path)), part).toEqual([]);
    }
  });

  it('the one list by its numbers: how many paths it holds, how many the rule refuses and how many it takes, each as a number and not as a bound (the reader\'s note, the lead\'s word SP-30 point 7)', () => {
    // The list as the case above builds it, sign by sign: the same signs, the same five forms, the same two lists before them.
    const signs = Array.from({ length: 0x180 }, (_, code) => String.fromCharCode(code));
    const LIST = [...new Set([...TAKEN, ...REFUSED, ...signs.flatMap((sign) => [`page/a${sign}b.png`, `${sign}a.png`, `page/${sign}a.png`, `page/a${sign}/b.png`, `page/a.${sign}.png`])])];
    const refused = LIST.filter((still) => !mayBeStillPath(still));
    const taken = LIST.filter((still) => mayBeStillPath(still));
    expect([signs.length, TAKEN.length, REFUSED.length]).toEqual([384, 6, 35]);
    expect([LIST.length, refused.length, taken.length]).toEqual([1941, 1613, 328]);
    expect(refused.length + taken.length).toBe(LIST.length);
    // Both who use the rule refuse that many and take that many.
    expect(LIST.filter((still) => saidBy(() => stillOf({ page: { still } }, () => true)) !== null).length).toBe(refused.length);
    expect(LIST.filter((still) => saidBy(() => pathOfStill({ page: { still } })) !== null).length).toBe(refused.length);
    // What is taken, by its form: the 63 signs of a name (26 small letters, 26 capitals, 10 digits, the underscore), the hyphen, and inside a part the dot; between two parts the slash.
    const named = signs.filter((sign) => /^[A-Za-z0-9_]$/.test(sign));
    expect(named.length).toBe(63);
    expect(signs.filter((sign) => mayBeStillPath(`page/a${sign}b.png`)).join('')).toBe([...named, '-', '.', '/'].sort().join(''));
    expect(signs.filter((sign) => mayBeStillPath(`${sign}a.png`)).join('')).toBe([...named, '-'].sort().join(''));
    expect(signs.filter((sign) => mayBeStillPath(`page/a${sign}/b.png`)).join('')).toBe([...named, '-'].sort().join(''));
  });

  it('neither who uses the rule holds a pattern of its own for the path, looked for by every form of call and not by one: no pattern is run on the path, the path is run on no pattern, and where each reads the path no pattern stands at all (the reader\'s note, the lead\'s word SP-30 point 7)', () => {
    const build = readFileSync(rootPath('src', 'build', 'page-still.ts'), 'utf8');
    const tool = readFileSync(rootPath('tools', 'page-still.mjs'), 'utf8');
    /** The path asks a pattern itself: match, matchAll and search take nothing else; replace, replaceAll and split where what they are handed is a pattern, written out, made, or held by a name in capitals. */
    const PATH_ASKS_A_PATTERN = /\bstill\s*\.\s*(?:match|matchAll|search)\s*\(|\bstill\s*\.\s*(?:replace|replaceAll|split)\s*\(\s*(?:\/|new\s+RegExp|RegExp|[A-Z][A-Z0-9_]+\b)/;
    /** A pattern is handed the path. */
    const PATTERN_GIVEN_THE_PATH = /\.\s*(?:test|exec)\s*\(\s*still\b/;
    /** Every form by which a pattern is run or made. */
    const FORMS_OF_PATTERN = ['.test(', '.exec(', '.match(', '.matchAll(', '.search(', '.replace(', '.replaceAll(', '.split(', 'RegExp'];
    /** The whole of a function of a file, from its first row to the row that closes it. */
    const bodyOf = (text, head) => {
      const from = text.indexOf(head);
      expect(text.split(head).length - 1, head).toBe(1);
      const to = text.indexOf('\n}\n', from);
      expect(to, head).toBeGreaterThan(from);
      return text.slice(from, to + 3);
    };
    for (const [name, text, head] of [['the build', build, 'export function stillOf('], ['the tool', tool, 'export function pathOfStill(']]) {
      // Anywhere in the file: the path is handed to no pattern, and asks none itself.
      expect(text, name).not.toMatch(PATH_ASKS_A_PATTERN);
      expect(text, name).not.toMatch(PATTERN_GIVEN_THE_PATH);
      // Where the path is read: no pattern at all, by any form of call, written out or made.
      const body = bodyOf(text, head);
      for (const form of FORMS_OF_PATTERN) expect(body.split(form).length - 1, `${name}, where it reads the path: ${form}`).toBe(0);
      expect(body.split('mayBeStillPath(still)').length - 1, name).toBe(1);
    }
    // The forms themselves: each finds a copy of the rule written in its way, in a row as either file would hold it.
    const rows = [
      'if (!/^[a-z/]+$/.test(still)) throw new Error(\'no\');', 'if (/^[a-z/]+$/.exec(still) === null) throw new Error(\'no\');', 'if (!still.match(/^[a-z/]+$/)) throw new Error(\'no\');',
      'if (still.search(/[^a-z/]/) !== -1) throw new Error(\'no\');', 'if ([...still.matchAll(/[^a-z/]/g)].length > 0) throw new Error(\'no\');', 'if (still.replace(/[a-z/]/g, \'\') !== \'\') throw new Error(\'no\');',
      'if (still.replaceAll(/[a-z/]/g, \'\') !== \'\') throw new Error(\'no\');', 'if (still.split(/[^a-z/]/).length > 1) throw new Error(\'no\');', 'if (!new RegExp(\'^[a-z/]+$\').test(still)) throw new Error(\'no\');',
      'if (!RegExp(\'^[a-z/]+$\').test(still)) throw new Error(\'no\');', 'if (!OWN_PATTERN.test(still)) throw new Error(\'no\');', 'if (OWN_PATTERN.exec(still) === null) throw new Error(\'no\');',
      'if (still.split(OWN_PATTERN).length > 1) throw new Error(\'no\');', 'if (still.replace(new RegExp(\'[a-z/]\', \'g\'), \'\') !== \'\') throw new Error(\'no\');',
    ];
    for (const row of rows) {
      const found = PATH_ASKS_A_PATTERN.test(row) || PATTERN_GIVEN_THE_PATH.test(row);
      expect([found, FORMS_OF_PATTERN.some((form) => row.includes(form))], row).toEqual([true, true]);
    }
    // What the tool does with the path beside the rule stays free: its ending, and its parts by the slash.
    expect(tool).toContain('!still.endsWith(\'.png\')');
    expect(tool).toContain('...still.split(\'/\')');
  });
});
