import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { entryStamp } from './entry-facts.ts';
import { markupWithStill } from './page-still.ts';

const root = resolve('example');
const id = '\0virtual:showcase-facts';
const filename = resolve(root, 'index.html');
const html = '<html><head><meta charset="utf-8"></head><body><img id="firstStill" hidden></body></html>';
const build = { commit: '1'.repeat(40), dirty: false, configSha256: '2'.repeat(64), extra: 'not-for-the-page' };
const hashes = { layout: '3'.repeat(64), inventory: '4'.repeat(64), path: 'private-path' };
const chunk = { type: 'chunk' as const, modules: { [id]: { renderedLength: 10 } }, imports: [] };
const ctx = { filename, bundle: { 'main.js': chunk }, chunk };
const expected = { commit: build.commit, commitDirty: false, config: build.configSha256, layout: hashes.layout, inventory: hashes.inventory };

function ready(on = true) {
  const stamp = entryStamp(root, id);
  stamp.start(on);
  stamp.loading();
  stamp.emitted(build, hashes);
  return stamp;
}

function marked(page = html, facts = expected) {
  return { html: page, tags: [{ tag: 'meta', injectTo: 'head', attrs: { name: 'showcase-entry-facts', content: JSON.stringify(facts) } }] };
}

describe('build identity before the world starts', () => {
  it('copies only the five runtime hash fields into one inert label, preserving the still', () => {
    const page = markupWithStill(html, 'stills/landing.png');
    expect(page).toContain('src="./stills/landing.png"');
    const stamp = ready();
    expect(stamp.markup(page, ctx)).toEqual(marked(page));
    expect(stamp.markup(html, ctx)).toEqual(marked());
    expect(() => markupWithStill(page, 'stills/landing.png')).toThrow();
  });

  it('never promotes a dirty or unknown revision, a short ID or malformed world facts', () => {
    const stamp = entryStamp(root, id);
    for (const dirty of [true, null, undefined, 'false', 0]) {
      stamp.start(true);
      stamp.loading();
      stamp.emitted({ ...build, dirty }, hashes);
      expect(stamp.markup(html, ctx)).toBe(html);
    }
    for (const [field, size] of [['commit', 40], ['configSha256', 64], ['layout', 64], ['inventory', 64]] as const) {
      const full = 'a'.repeat(size);
      for (const bad of [null, undefined, 0, [full], full.slice(1), full + 'a', full.toUpperCase(), full + '\n', '"><' + full.slice(3)]) {
        stamp.start(true);
        stamp.loading();
        stamp.emitted({ ...build, [field]: bad }, { ...hashes, [field]: bad });
        expect(stamp.markup(html, ctx)).toBe(html);
      }
    }
  });

  it('stays off dev, other HTML, and entries without the retained module', () => {
    const stamp = ready();
    expect(ready(false).markup(html, ctx)).toBe(html);
    expect(stamp.markup(html, { ...ctx, server: {} })).toBe(html);
    expect(stamp.markup(html, { ...ctx, filename: resolve(root, 'other', 'index.html') })).toBe(html);
    expect(stamp.markup(html, { ...ctx, bundle: undefined })).toBe(html);
    expect(stamp.markup(html, { ...ctx, chunk: undefined })).toBe(html);
    expect(stamp.markup(html, { ...ctx, chunk: { ...chunk, modules: { [id]: { renderedLength: 0 } } } })).toBe(html);
    const other = { ...chunk, modules: {}, imports: ['other.js', 'missing.js', 'picture.png'] };
    const bundle = { ...ctx.bundle, 'other.js': other, 'picture.png': { type: 'asset' as const } };
    expect(stamp.markup(html, { ...ctx, bundle, chunk: other })).toBe(html);
    expect(stamp.markup(html, { ...ctx, bundle, chunk: { ...other, imports: ['other.js', 'main.js'] } })).toEqual(marked());
  });

  it('cannot carry a label through a cached build, a failed second load or a competing emission', () => {
    const stamp = ready();
    const independent = ready();
    stamp.start(true);
    expect(stamp.markup(html, ctx)).toBe(html);
    stamp.loading();
    expect(stamp.markup(html, ctx)).toBe(html);
    const commit = 'b'.repeat(40);
    stamp.emitted({ ...build, commit }, hashes);
    expect(stamp.markup(html, ctx)).toEqual(marked(html, { ...expected, commit }));
    stamp.loading();
    expect(stamp.markup(html, ctx)).toBe(html);
    stamp.emitted(build, hashes);
    expect(stamp.markup(html, ctx)).toBe(html);
    expect(independent.markup(html, ctx)).toEqual(marked());
  });

  it('rejects a prewritten label in the real production document even without current facts', () => {
    const stamp = ready();
    const stale = '<meta name="SHOWCASE-ENTRY-FACTS" content="stale">' + html;
    expect(() => stamp.markup(stale, ctx)).toThrow(/reserved/);
    stamp.start(true);
    expect(() => stamp.markup(stale, ctx)).toThrow(/reserved/);
    expect(stamp.markup(stale, { ...ctx, filename: resolve(root, 'other.html') })).toBe(stale);
  });
});
