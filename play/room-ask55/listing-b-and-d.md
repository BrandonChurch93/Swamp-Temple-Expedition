# ASK 55: the listing of the two folders the lead allowed (n4315), before anything is removed

Written Dec 11, 2026, 10:22 PM MT (clock) by scenes_near_builder. Every figure MEASURED by the command named.

## /home/user/workspace/ste-pairs/out/work/test-page

- files (find -type f | wc -l): 1406; folders: 47; links: 0
- size (du -sm): 682 MB
- newest file: 2026-12-12 03:19 UTC /home/user/workspace/ste-pairs/out/work/test-page/dist/models/spider/spider.rough.glb
- by ending (count, bytes): json 49 1394439; js 13 5840474; html 2 6362; png 190 213812836; txt 2 303656; glb 1150 489714936; 
- sound pieces (mp3 wav ogg m4a flac aac opus aiff): 0
- film or clip files (mp4 webm mov mkv): 0
- names that hold frame, take, seq, clip or film: 0
- .git inside (any file or folder named .git): 0
- notes or indexes (md, txt, log, tmp, names that hold index, memory, state, notes, lead): dist/assets/index-BFldjkTB.js dist/THIRD-PARTY-NOTICES.txt dist/index.html dist-light/assets/index-CksbQPfz.js dist-light/THIRD-PARTY-NOTICES.txt dist-light/index.html 
- Blender files or bake logs (blend, blend1, py): 0
- top folders: built.json dist dist-light 

## /home/user/workspace/ste-set/dist

- files (find -type f | wc -l): 693; folders: 23; links: 0
- size (du -sm): 336 MB
- newest file: 2026-12-09 05:59 UTC /home/user/workspace/ste-set/dist/models/spider/spider.rough.glb
- by ending (count, bytes): json 24 676366; js 7 3727761; html 1 2038; png 95 106958845; txt 1 151828; glb 565 238945036; 
- sound pieces (mp3 wav ogg m4a flac aac opus aiff): 0
- film or clip files (mp4 webm mov mkv): 0
- names that hold frame, take, seq, clip or film: 0
- .git inside (any file or folder named .git): 0
- notes or indexes (md, txt, log, tmp, names that hold index, memory, state, notes, lead): assets/index-BF4OccV4.js THIRD-PARTY-NOTICES.txt index.html 
- Blender files or bake logs (blend, blend1, py): 0
- top folders: THIRD-PARTY-NOTICES.txt assets index.html models 

## Does anything stand on this machine alone?

Both folders are built sites: `npm run build` writes `dist` from the tracked tree (the page file writes its two under `out/work/test-page`). A picture in a built site is a copy of a tracked file; a model is packed by the build from a tracked model. MEASURED by sha256:

- b: 190 of its 190 png files are byte for byte a file under `ste-pairs/public` now (tree at `54661511c04bc1dd1c267f6d7e0ddebde6d040a2`); not found there: 0 []. Files under that `public` that git does not track: 0. Models: 1150 glb in the built site(s), 575 glb tracked under `public` (the build packs each into its tiers).
- d: 93 of its 95 png files are byte for byte a file under `ste-set/public` now (tree at `7d703fe8a700a8b7e7ee02b13949cbd35c0f0e10`); not found there: 2 ['models/hands/idol-stone-mottled-green.height.png', 'models/hands/idol-stone-mottled-green.colour.png']. Files under that `public` that git does not track: 0. Models: 565 glb in the built site(s), 565 glb tracked under `public` (the build packs each into its tiers).

- The two png of d not under `ste-set/public` now (`models/hands/idol-stone-mottled-green.height.png`, sha256 9c2900be..., git blob 9f08677958d578de4fa59843b4bc599c1aec1638; `...colour.png`, sha256 0a1238b5..., git blob 52c756d15db12d348f5b359f0ee830efe8c1517f): each is a blob of the repo's history (`git log --all --find-object`: commits e4b069818 and a31dfd5e4, both held by `origin/main`): that site was built from an older tree of the same folder. They stand on GitHub.
- `built.json` of b holds one sum (`{"of": "a07f0712..."}`), the page file's own mark of what it built; the file writes it again.

## Read by me: clean

No sound piece, no film or clip file, no frame, no kept take, no bake folder, no Blender file, no note of mine, no index of rule 5 (the only names with `index` are the built page `index.html` and its script `assets/index-*.js`; the only txt is the build's `THIRD-PARTY-NOTICES.txt`), no `.git`, no link, and nothing that stands on this machine alone: every picture is a tracked file's copy or a blob of the pushed history, every model is packed by the build from a tracked model.

Made again by: b, `npx vitest run tests/core/page.test.mjs` in `ste-pairs` (it builds both sites first); d, `npm run build -- --mode working` in `ste-set`. No run uses either; no test is running (`pgrep -f vitest`: none).

The whole list of files (bytes, path) stands beside this file: `files-b.txt`, `files-d.txt`.
