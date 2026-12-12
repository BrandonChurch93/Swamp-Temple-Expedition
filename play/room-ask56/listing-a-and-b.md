# ASK 56 (n4349, n4351 point 2): two folders of the memory disk, listed. Nothing is removed, nothing is moved.

Written Dec 11, 2026, 11:31 PM MT (clock). By scenes_near_builder. This takes the place of my first listing of 11:27 PM MT (commit c02bff92a), which lacked the counts.

MEASURED by df at 11:25 PM MT: work disk 1,559 MB free; memory disk (/dev/shm, 3,979 MB) 801 MB free, 3,179 MB used.

## a. /dev/shm/near-moved: 1,053 MB by du; 1,816 files (files-a.txt, bytes and path of each)

One level down, by du:

| folder | MB | what it is | from which head |
|---|---|---|---|
| /dev/shm/near-moved/test-site | 373 | a built site (dist, 416 files) that a test run of mine built; moved from ste-pairs/out/work/test-site on Dec 10 when that run filled the work disk | UNKNOWN: the head of that run is not written in the folder |
| /dev/shm/near-moved/test-hands-desk | 340 | the same kind (dist, 697 files), built by the hands' desk test; moved the same hour | UNKNOWN, the same |
| /dev/shm/near-moved/band-dist-before-d67d85690 | 342 | a working build (703 files), the band probe's before | d67d85690 (STATED by its name and my state file) |

Counts, MEASURED by find: sound pieces (mp3, wav, ogg, flac, m4a, aac, opus) 0; film clips (mp4, mov, webm, mkv, avi) 0; .git folders 0; links 0; Blender files (blend, blend1) 0; folders named attachments, frames, film, clips or renders 0. Pictures (png, jpg, webp, exr) 274, every one under a built site's models folder (the sheets the models wear): test-hands-desk/dist/models 95, test-site/dist/models 84, band-dist-before/models 95. No frame of a film, no still of a view.

Made again by: a build of its head. Not built again to prove it.

## b. /dev/shm/near-gate-scratch: 641 MB by du; 2,147 files and 2 links (files-b.txt)

A copy of the tree made for the gate specimen's variants. MEASURED now by git hash-object on every file against the tree of `bbb1be7b5` (the head of agent/scenes-near-gate-specimen that landed): 2,147 of 2,147 files have that head's own sum at their own path; none differs, none is outside that head (files-b-sums-against-bbb1be7b5.txt). So every file of it is on GitHub.

One level down, by du (MB): public 503; pipeline 113; src 11; tests 7; kit 4; ASSETS.md 2; config 2; parts 2; audio, cut, sound, tools, world and the top files 1 or less each; node_modules 0 and references 0 (links).

Counts, MEASURED by find: sound pieces 0 (audio and sound hold 65 md, 2 json, 1 csv); film clips 0; .git folders 0; Blender files 0; folders named attachments, frames, film, clips or renders 0. Pictures 522, all files of that head: pipeline/blender 416 and pipeline/generated 7 (looks and sheets), public/models 95, tests/hands/stills 4.

LINKS THAT LEAD OUT: 2. near-gate-scratch/node_modules -> /home/user/workspace/ste/node_modules; near-gate-scratch/references -> /home/user/workspace/ste-pairs/references. A removal must not follow them. If the word comes I move the two links out first to ste/out/work/near/moved-links/, count the files of both targets before and after, and remove with rm -r --one-file-system by the full path.

## c. /dev/shm/near-tools-n4190 (1,485 MB): Blender 4.5.17. Stays.

## Reckoned

With a and b gone the memory disk has about 2,495 MB free (801 + 1,053 + 641). The work disk (1,559 MB free) cannot take them without falling under the 985 MB of n4303.
