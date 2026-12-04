// Tests of the door of the tools that draw the built page (tools/lib/site-head.mjs; the lead's note n2450 of
// Dec 4, 2026, 11:31 AM MT, point 3): `still`, `seq`, `determinism` and `budget` refuse a dist/ that was not built
// from the tree's head, and the refusal names the two commits. Nothing is drawn here and no program is started:
// the page is a stand-in of this file, and the commits are words made here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';
import { SiteNotOfHead, TOOLS_OF_HEAD, captureOfHead, ofHead, siteRefusal } from '../../tools/lib/site-head.mjs';

const HEAD = 'a'.repeat(40);
const OLDER = 'b'.repeat(40);

/** A stand-in of openShowcase: every page it opens names `built()` as the commit it was built from. */
function siteOf(built) {
  const opened = [];
  const closed = [];
  const open = async (options) => {
    const session = { info: { hashes: { commit: built(), commitDirty: false } }, options, close: async () => { closed.push(session); } };
    opened.push(session);
    return session;
  };
  return { open, opened, closed };
}

describe('the refusal of a site that is not of the head', () => {
  it('is none where the page names the commit git names, and none where neither names one', () => {
    expect(siteRefusal({ built: HEAD, head: HEAD })).toBe(null);
    expect(siteRefusal({ built: null, head: null })).toBe(null);
    expect(siteRefusal({ built: undefined, head: '' })).toBe(null);
  });

  it('names the two commits, whole, says that nothing was drawn and how the site is built again', () => {
    const words = siteRefusal({ built: OLDER, head: HEAD });
    expect(words).toContain(`dist/ was built from the commit ${OLDER}`);
    expect(words).toContain(`the tree's head is the commit ${HEAD}`);
    expect(words).toMatch(/^nothing was drawn: /);
    expect(words).toContain('npm run build');
    // The other way round is another refusal: neither commit is taken for the other.
    expect(siteRefusal({ built: HEAD, head: OLDER })).toContain(`dist/ was built from the commit ${HEAD}`);
  });

  it('refuses a page that names no commit beside a head, and a head git does not name beside a page that names one', () => {
    for (const none of [null, undefined, '', 7, {}]) {
      const noSite = siteRefusal({ built: none, head: HEAD });
      expect(noSite, String(none)).toContain('dist/ names no commit it was built from');
      expect(noSite, String(none)).toContain(HEAD);
      const noHead = siteRefusal({ built: OLDER, head: none });
      expect(noHead, String(none)).toContain('git names no head for the tree');
      expect(noHead, String(none)).toContain(OLDER);
    }
  });
});

describe('the opening of the page with the door behind it', () => {
  it('hands on the page of a site of the head as it is, with what was asked of it, and closes nothing', async () => {
    const site = siteOf(() => HEAD);
    const open = ofHead(site.open, () => HEAD);
    const asked = { mode: 'capture', width: 160, height: 90, tier: 'rough', query: { scene: 'a scene' } };
    const session = await open(asked);
    expect(session).toBe(site.opened[0]);
    expect(session.options).toBe(asked);
    expect(site.closed).toEqual([]);
  });

  it('closes the page of a site of another commit, once, and throws the refusal with the two commits', async () => {
    const site = siteOf(() => OLDER);
    const open = ofHead(site.open, () => HEAD);
    let thrown = null;
    try { await open({}); } catch (e) { thrown = e; }
    expect(thrown).toBeInstanceOf(SiteNotOfHead);
    expect(thrown.message).toBe(siteRefusal({ built: OLDER, head: HEAD }));
    expect(thrown.built).toBe(OLDER);
    expect(thrown.head).toBe(HEAD);
    expect(site.opened).toHaveLength(1);
    expect(site.closed).toEqual([site.opened[0]]);
    // The broken copy: the opening without the door. It hands on the page of the older site, and nothing is closed.
    const bare = siteOf(() => OLDER);
    const session = await bare.open({});
    expect(session.info.hashes.commit).toBe(OLDER);
    expect(bare.closed).toEqual([]);
  });

  it('asks for the head once, at the first page: a commit made under a run does not stop its later pages', async () => {
    let asks = 0;
    let head = HEAD;
    const site = siteOf(() => HEAD);
    const open = ofHead(site.open, () => { asks += 1; return head; });
    expect(asks).toBe(0);
    await open({});
    head = OLDER;
    await open({});
    await open({});
    expect(asks).toBe(1);
    expect(site.opened).toHaveLength(3);
    expect(site.closed).toEqual([]);
    // A site built again under the run from another commit is refused at its next page.
    let built = HEAD;
    const moved = siteOf(() => built);
    const again = ofHead(moved.open, () => HEAD);
    await again({});
    built = OLDER;
    await expect(again({})).rejects.toBeInstanceOf(SiteNotOfHead);
    expect(moved.closed).toEqual([moved.opened[1]]);
  });

  it('leaves every other part of a capture module as it is', async () => {
    const site = siteOf(() => OLDER);
    const capture = { openShowcase: site.open, drawStill: () => 'a still', drawFrame: () => 'a frame', writeOut: () => 'written' };
    const behind = captureOfHead(capture, () => HEAD);
    expect(Object.keys(behind).sort()).toEqual(Object.keys(capture).sort());
    for (const name of ['drawStill', 'drawFrame', 'writeOut']) expect(behind[name], name).toBe(capture[name]);
    expect(behind.openShowcase).not.toBe(capture.openShowcase);
    await expect(behind.openShowcase({})).rejects.toThrow(/nothing was drawn/);
  });
});

// The four tools as they stand in the tree: each opens the page through the door and by no way round it.
const HANDED = /\.then\(\(capture\) => run[A-Z][A-Za-z]*\(\{ flags: readFlags\(\)\.flags, capture: captureOfHead\(capture\) \}\)\)/;
const count = (text, word) => text.split(word).length - 1;

/** True where a tool's text opens the page only through the door. */
function takesTheDoor(text) {
  // A tool whose page is handed in (a test hands its own): the command hands in the capture module behind the door.
  if (/\.then\(\(capture\) => run[A-Z]/.test(text)) {
    return count(text, "import { captureOfHead } from './lib/site-head.mjs';") === 1 && HANDED.test(text) && count(text, '.then((capture) => run') === 1;
  }
  // A tool that imports the opening by name: the name it calls is the door, and the bare opening is named twice only,
  // where it is imported and where it is put behind the door.
  return count(text, "import { ofHead } from './lib/site-head.mjs';") === 1
    && /import \{[^}\n]*\bopenShowcase as openSite\b[^}\n]*\} from '\.\/lib\/capture\.mjs';/.test(text)
    && count(text, 'const openShowcase = ofHead(openSite);') === 1
    && (text.match(/\bopenSite\b/g) ?? []).length === 2
    && count(text, 'await openShowcase(') >= 1;
}

describe('the tools that draw the built page', () => {
  const textOf = (tool) => readFileSync(rootPath('tools', `${tool}.mjs`), 'utf8');

  it('are still, seq, determinism and budget, and each opens the page only through the door', () => {
    expect(TOOLS_OF_HEAD).toEqual(['still', 'seq', 'determinism', 'budget']);
    for (const tool of TOOLS_OF_HEAD) expect(takesTheDoor(textOf(tool)), tool).toBe(true);
  });

  it('a broken copy of each, with the page opened bare, is told', () => {
    const breaks = {
      still: [['capture: captureOfHead(capture) })', 'capture })']],
      budget: [['capture: captureOfHead(capture) })', 'capture })']],
      seq: [['const openShowcase = ofHead(openSite);', 'const openShowcase = openSite;'], ['await openShowcase(', 'await openSite(']],
      determinism: [['const openShowcase = ofHead(openSite);', 'const openShowcase = openSite;'], ['await openShowcase(', 'await openSite(']],
    };
    expect(Object.keys(breaks).sort()).toEqual([...TOOLS_OF_HEAD].sort());
    for (const tool of TOOLS_OF_HEAD) {
      const text = textOf(tool);
      for (const [from, to] of breaks[tool]) {
        const broken = text.replace(from, () => to);
        expect(broken, `${tool}: ${from}`).not.toBe(text);
        expect(takesTheDoor(broken), `${tool}: ${from}`).toBe(false);
      }
    }
  });

  it('seq clears the folder of a run only once the page is open and let through', () => {
    const text = textOf('seq');
    // The first clearing of the folder in the tool's text lies behind the opening: a refused run leaves the frames of an earlier one.
    const clearedBehind = (tool) => tool.indexOf('rmSync(framesDir') > tool.indexOf('await openShowcase(') && tool.indexOf('await openShowcase(') > -1;
    expect(clearedBehind(text)).toBe(true);
    // The broken copy: the folder cleared ahead of the opening, as it was.
    const opening = '  const session = await openShowcase(';
    const broken = text.replace(opening, () => `  rmSync(framesDir, { recursive: true, force: true });\n${opening}`);
    expect(broken).not.toBe(text);
    expect(clearedBehind(broken)).toBe(false);
  });
});
