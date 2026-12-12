# ASK 56 (n4349): what could leave the memory disk, listed before any removal

Written Dec 11, 2026, 11:27 PM MT (clock). By scenes_near_builder. Nothing is removed and nothing is moved by me: removal is the lead's word.

MEASURED by df at 11:25 PM MT: work disk 1,559 MB free; memory disk (/dev/shm, 3,979 MB) 801 MB free, 3,179 MB used.

## a. /dev/shm/near-moved (1,053 MB by du; 1,816 files, no link; files-a.txt)

- /dev/shm/near-moved/test-site (373 MB; dist, 416 files): a built site of a test run, moved there Dec 10 when a run filled the work disk.
- /dev/shm/near-moved/test-hands-desk (340 MB; dist, 697 files): the same, of the hands' desk test.
- /dev/shm/near-moved/band-dist-before-d67d85690 (342 MB; 703 files): the working build of d67d85690, the band probe's before.
- Each is made again by a build of its head. STATED by my notes of those days; not built again to prove it.

## b. /dev/shm/near-gate-scratch (641 MB by du; 2,147 files and 2 links; files-b.txt)

- A scratch copy of the tree made for the gate specimen's variants (report branch play/gate/, scratch scripts ste-pairs/out/work/near/play/g/). STATED by my state file: makeable again; not compared file by file with GitHub today.
- TWO LINKS inside, named because of what they point at: near-gate-scratch/node_modules -> /home/user/workspace/ste/node_modules and near-gate-scratch/references -> /home/user/workspace/ste-pairs/references. A removal must not follow them: rm -r removes a link and not what it points at; I would move the two links out first and show both targets whole before and after (count of files).
- No file under a references folder of its own, no .git folder (MEASURED: grep of files-b.txt).

## c. /dev/shm/near-tools-n4190 (1,485 MB): Blender 4.5.17, fetchable again. Stays by my own wish: a bake needs it.

## Reckoned

With a and b gone the memory disk has about 2,495 MB free (801 + 1,053 + 641). The work disk (1,559 MB free) cannot take them without falling under the 985 MB line of n4303.
