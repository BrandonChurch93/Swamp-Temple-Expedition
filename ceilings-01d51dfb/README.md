# The probe's raw output for the ceilings list (notes n3356, n3371, n3377)

On a branch that is never merged. Made by `scenes_near_builder` on its own machine (4 cores, boot id `b1a1429c`), Dec 9, 2026; written at clock read 01:07:20 MT.

- What was probed: `groundOf` of `src/scenes/logrun/blockout.ts` at `agent/scenes-near-ceilings` `01d51dfbbdb698c03c46ab267ed6ac9fda750aa9` (one commit on walk's `2ce236e9d3a164a3bc457f171520d6968ca8af24`), in its worktree, `git status` empty but for the untracked link `node_modules`. Run at 1:06 AM MT (clock read 01:06:50 right after it), exit 0, nothing on stderr. No draw; no page was opened.
- `ceil-probe.raw.json`: the raw output, as printed (1,180 bytes). For each of the six far units: whether the ground has the key `ceilings`, the ids of the list in order, the kinds of their shapes, the counts of the ground's solids, floors and waters, how many of the list's ids are also among the solids, and whether each id stands once.
- `ceil-probe.ts` and `ceil-probe.mjs`: the probe itself (it lay under that tree's `out/work/`, git-ignored; run by `node out/work/ceil-probe.mjs` from the tree's root; it loads the TypeScript through Vite's runner, as `src/walk/run-walk.mjs` does).
- What it says (MEASURED): 19 ceilings in all: logrun 3, roots 8, flooded 4, sideroom 3, heart 1; escape none (the key is left out). All boxes. Each id once. None among the solids. The solids of those units number 4, 17, 23, 11, 24 and 0.
- The same probe was first run on the change before its commit (12:51 AM MT) with the same numbers; that run's print was not kept as a file, so this run on the committed head is the one kept.

## sha256

- `ceil-probe.raw.json`: `3e506371591e8e086966afe1d32f70e148f528990a8d5c8eac79fd01e0af80a8`
- `ceil-probe.ts`: `9e450f1beb84860c50dda2a8587d0988bb07f8a8983f7a2e99431cabecbf5a1b`
- `ceil-probe.mjs`: `432ddb6834bdbad6bf4aa24c1de61e9df3371527452b066f2373632de4339b1b`
- `ceil-probe.stderr.txt`: `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`
