# Proof for the scratch tree five-762b56eea before it goes (the deputy's note n4743, Dec 12, 5:37 PM MT)

All MEASURED on the machine at 5:38 to 5:45 PM MT by read-only commands (git with GIT_OPTIONAL_LOCKS=0). Nothing
removed. The tree: /home/user/workspace/five-762b56eea, a worktree of my clone, 1,458 MB without its git folder.

## 1. The head is reachable from a ref on GitHub

- `git rev-parse HEAD` in the tree: 762b56eeaaf1505a46fee576dfe18667d3c15b82 (detached).
- `git ls-remote origin`: `762b56eeaaf1505a46fee576dfe18667d3c15b82 refs/heads/agent/tools-kept-take-175`.

## 2. `git status --short --ignored` in the tree: three lines, word for word

    ?? node_modules
    !! dist/
    !! out/work/

Nothing uncommitted (no line with M, A, D or R).

| entry | size | what it is |
|---|---|---|
| node_modules | a link of 47 bytes to /home/user/workspace/escape-record/node_modules | not a folder of the tree; its target lies outside and stays |
| dist/ | 345 MB, 703 files | the build of step 1 (575 glb, 95 png, 24 json, 7 js, 1 html, 1 txt) |
| out/work/ | 85 MB, 18 files | the outputs of the five steps; listed in 3 |

88 tracked files under references/drafts are not checked out in this tree (marked skip-worktree, for the disk); they
are in the head and lose nothing.

**By the letter of point 2:** out/work/ is not a build output; it is what the five steps wrote. Its files are below.

## 3. Stills with papers, and bakes

- Pictures in the tree outside dist/ (png, jpg, blend, exr): 815, every one tracked in the head. No untracked still.
- dist/: of its 670 pictures and models, 119 have the same bytes as a blob in the head; the other 551 are
  dist/models/*.glb, the build's own packed copies of the tracked public/models (READ: vite.config.ts lines 180 to
  197, "the models of the built site, written again with their geometry as compressed buffers").
- No bake was made in this tree: nothing untracked but the three entries above.
- out/work/, each file with the first 16 of its sha256, its bytes, and its twin on GitHub
  (`agent/roomwater-play-report`, this folder; same git blob, so the same bytes):

| file | sha256 | bytes | twin |
|---|---|---|---|
| five/run.sh | 872684ffc5813d0a | 1,392 | run.sh |
| five/step1-first-try-without-approved.txt | e31b538a7c8a7f87 | 9,574 | step1-first-try-without-approved.txt |
| five/step1.txt | fecfd4df8362f095 | 1,822 | step1.txt |
| five/step2.txt | 97b212dbd8a517e8 | 7,762 | step2.txt |
| five/step3.txt | 471e42d8b7e9fd40 | 832 | step3.txt |
| five/step4.txt | 0bfc1a851aab39be | 263 | step4.txt |
| five/step5.txt | e15249841b2d17d3 | 2,011 | step5.txt |
| five/times-1-4.txt | 75ac6acdfc7833a0 | 820 | times-1-4.txt |
| five/times-first-try.txt | 6d97591a35231938 | 199 | times-first-try.txt |
| five/times.txt | af38863f448eb0ba | 284 | times-5.txt |
| determinism/ask77/determinism.json | c416a1e2fe54bc7f | 6,327 | determinism.json (added with this proof) |
| takes/whole.take.record.json | 2e98ce0c0f2e9a3b | 1,342 | whole.take.record.json (added with this proof) |
| walk/whole.inputs.report.json | cd3d7fc52fd902c4 | 23,761 | whole.inputs.report.json (added with this proof) |
| five/run-1-4.log, five/run-5.log | e3b0c44298fc1c14 | 0 each | none: empty files |
| takes/whole.inputs.json | 806a7294c43fc5ad | 19,939,839 | **none** |
| takes/whole.take.json | c10030b2ded1a647 | 20,464,085 | **none** |
| walk/whole.inputs.take.json | aa3e6acaae130a86 | 48,082,215 | **none** |

The three without a twin are no stills and no bakes: the performer's whole take, its inputs, and the walker's take
of those inputs, 88 MB together, made by steps 2 and 3 from the head. Step 4 found the take THE SAME as
tools/kept-take.json of the head (41,158 ticks, sum d38c3ac0fc85b9528ef8a1f5bd880befae784ef724decf4f6046765acea0e9e4),
so the same head makes them again. Their papers (the take's record, the walk's report, determinism.json) are here.
