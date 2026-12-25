// A fact about the initial document, not a claim that it was served, ran or loaded its assets.
// Compare the decoded meta content with info().hashes from the SAME navigation when available.
import { resolve } from 'node:path';

const name = 'showcase-entry-facts';
type Build = { commit: unknown; dirty: unknown; configSha256: unknown };
type Hashes = { layout: unknown; inventory: unknown };
type Chunk = { type: 'chunk'; modules: Record<string, { renderedLength: number }>; imports: readonly string[] };
type Output = Record<string, Chunk | { type: 'asset' }>;
type Document = { filename: string; server?: unknown; bundle?: Output; chunk?: Chunk };

function entryFacts(build: Build, hashes: Hashes): string | null {
  const { commit, dirty: commitDirty, configSha256: config } = build;
  const { layout, inventory } = hashes;
  const digest = (v: unknown) => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);
  // dirty covers tracked changes only. No Git, abbreviated revision or missing input: no label.
  if (commitDirty !== false || typeof commit !== 'string' || !/^[0-9a-f]{40}$/.test(commit) ||
      !digest(config) || !digest(layout) || !digest(inventory)) return null;
  return JSON.stringify({ commit, commitDirty, config, layout, inventory });
}

// Another entry can use these plugins too. Count only code retained by this entry or a static import.
function includesFacts(chunk: Chunk, bundle: Output, id: string): boolean {
  const seen = new Set<string>();
  const pending = [chunk];
  for (const part of pending) {
    if (Object.hasOwn(part.modules, id) && part.modules[id].renderedLength > 0) return true;
    for (const file of part.imports) {
      if (seen.has(file)) continue;
      seen.add(file);
      const next = bundle[file];
      if (next?.type === 'chunk') pending.push(next);
    }
  }
  return false;
}

/** One instance per showcase-facts plugin. No new reads of Git, config or world files. */
export function entryStamp(root: string, resolved: string) {
  const index = resolve(root, 'index.html');
  let enabled = false;
  let loads = 0;
  let content: string | null = null;
  return {
    start(productionBuild: boolean) {
      enabled = productionBuild;
      loads = 0;
      content = null;
    },
    loading() {
      // Forget an earlier success even if loading this time throws. Ambiguous emissions get no label.
      loads++;
      content = null;
    },
    emitted(build: Build, hashes: Hashes) {
      if (enabled && loads === 1) content = entryFacts(build, hashes);
    },
    markup(html: string, ctx: Document) {
      if (!enabled || ctx.server || !ctx.bundle || resolve(ctx.filename) !== index) return html;
      if (html.toLowerCase().includes(name)) throw new Error('index.html already contains the reserved showcase-entry-facts label.');
      if (!content || !ctx.chunk || !includesFacts(ctx.chunk, ctx.bundle, resolved)) return html;
      // Vite escapes attributes. Append in the head, after the charset; never add a visible element.
      return { html, tags: [{ tag: 'meta', injectTo: 'head' as const, attrs: { name, content } }] };
    },
  };
}
