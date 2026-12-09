# The list the lead's word of 12:41 PM MT, Dec 9 asks for, before the three things go (far; written 12:42:30 PM MT)

His words: "First push one list to your proof branch: the full exact path and the size of each of the three things below, the sha256 of each of the 11 held stills, and the df line as it reads before."

## The three things, each by its full exact path

| | full exact path | what | files | bytes (sum of the files) | MB by `du -sm` |
|---|---|---|---|---|---|
| a | `/home/user/workspace/ste/dist` | the main tree's dist folder (built 12:11 PM MT) | 692 | 350,681,592 | 336 |
| b | `/home/user/workspace/ste/out/work/wt-far2/dist` | the scratch tree's dist folder (the old base's build) | 692 | 350,404,194 | 336 |
| c | the 11 files named below, in `/home/user/workspace/ste/out/work/rows/disc-before-4b2fbc469/rough/` | the 11 held rough stills of the old base | 11 | 73,929,636 | (11 files; the folder and its text files stay) |

## c. The 11 held stills, each by its full exact path, with its size and sha256

| full exact path | bytes | sha256 |
|---|---|---|
| `/home/user/workspace/ste/out/work/rows/disc-before-4b2fbc469/rough/boardwalk.look.png` | 7,867,490 | `c4acf26d01dd4a8e9ddf591fd644adb769380c2442193fc6eb6d9129eddd0e6e` |
| `/home/user/workspace/ste/out/work/rows/disc-before-4b2fbc469/rough/boardwalk.test.png` | 6,831,675 | `3a0ead08ea8775b4b2536705beb3e0e94b9cd73a325a2d795124ae27945be9b3` |
| `/home/user/workspace/ste/out/work/rows/disc-before-4b2fbc469/rough/causeway.head.png` | 6,270,464 | `bdb42b0c086b82c041e9e0b2d94211a27e845fd55e8abb819228a291138023d8` |
| `/home/user/workspace/ste/out/work/rows/disc-before-4b2fbc469/rough/causeway.test.png` | 6,568,621 | `10f22d897f930daafd4278239ef479ae20194b7ad8965c1c319b3f6cf8cd4c1b` |
| `/home/user/workspace/ste/out/work/rows/disc-before-4b2fbc469/rough/crossing.test.png` | 7,151,644 | `8134a344b0b779ae13c5a384f03b7a737c41354f77c4896227de990d6def910f` |
| `/home/user/workspace/ste/out/work/rows/disc-before-4b2fbc469/rough/crossing.walker.png` | 5,390,882 | `a189099ebd8ac7ba13492751b0863cedd2174f1ba5f7e15cdd70090f424d99f8` |
| `/home/user/workspace/ste/out/work/rows/disc-before-4b2fbc469/rough/gate.test.png` | 6,783,603 | `148398414a2300797458df43c0193b6b1c659f920f351dcf4f9b691846f62878` |
| `/home/user/workspace/ste/out/work/rows/disc-before-4b2fbc469/rough/landing.test.png` | 6,175,137 | `de17892174a9b3431521fe1eba6a2c1bb9aa61fd89be8d2bada051db44d216af` |
| `/home/user/workspace/ste/out/work/rows/disc-before-4b2fbc469/rough/logrun.test.png` | 5,969,171 | `0ec8501a9554b64bf803b46e06ef6ce297b4b09ed5705a381bea54fa3c612050` |
| `/home/user/workspace/ste/out/work/rows/disc-before-4b2fbc469/rough/roots.test.png` | 7,513,071 | `0224caede27f32f929383ad5bb389b96c8b154f83cda163943950c3f54f53318` |
| `/home/user/workspace/ste/out/work/rows/disc-before-4b2fbc469/rough/roots.walker.png` | 7,407,878 | `b405009b2baf84591263948e6728923491d4eefc5ad6d779eaf5be3c857dc712` |

## The df line as it reads before (MEASURED, word for word)

`df -m /home/user/workspace/ste`:

```
Filesystem     1M-blocks  Used Available Use% Mounted on
/dev/root          25189 23235      1683  94% /
```

`df -B1 /home/user/workspace/ste`:

```
Filesystem       1B-blocks        Used  Available Use% Mounted on
/dev/root      26412470272 24363638784 1764167680  94% /
```

Nothing is removed as this list is written. Every file of a and b by path, bytes and last change stands in `disc/take38-CLEAR-ROOM-FILES.tsv` beside this list (sets 1 and 2). Nothing else goes: no prune, no gc, no repack, no other file or folder.
